import prisma from "../db.js";

/**
 * GET /api/search
 *
 * Searches across orders → customers → products with flexible filters.
 *
 * Query parameters:
 *   - customerName  (string)   — partial match on customer name
 *   - productName   (string)   — partial match on product name
 *   - startDate     (string)   — ISO date, lower bound of orderDate
 *   - endDate       (string)   — ISO date, upper bound of orderDate
 *   - page          (number)   — page number (default 1)
 *   - limit         (number)   — results per page (default 20, max 100)
 */
export const search = async (req, res) => {
  try {
    const {
      customerName,
      productName,
      startDate,
      endDate,
      page = 1,
      limit = 20,
    } = req.query;

    // ── Pagination ────────────────────────────────────────────────────────────
    const take = Math.min(parseInt(limit) || 20, 100);
    const skip = (Math.max(parseInt(page) || 1, 1) - 1) * take;

    // ── Build dynamic WHERE clause ────────────────────────────────────────────
    // Prisma's nested filtering lets us join across orders → customers and
    // orders → orderdetails → products in a single readable query.
    const where = {};

    // Filter by customer name (case-insensitive partial match)
    if (customerName) {
      where.customers = {
        customerName: { contains: customerName },
      };
    }

    // Filter by order date range
    if (startDate || endDate) {
      where.orderDate = {};
      if (startDate) where.orderDate.gte = new Date(startDate);
      if (endDate) where.orderDate.lte = new Date(endDate);
    }

    // Filter by product name — we use "some" because an order has MANY
    // orderdetails, and each detail links to a product. "some" means
    // "at least one orderdetail must match this condition".
    if (productName) {
      where.orderdetails = {
        some: {
          products: {
            productName: { contains: productName },
          },
        },
      };
    }

    // ── Execute query + count in parallel ─────────────────────────────────────
    const [orders, total] = await Promise.all([
      prisma.orders.findMany({
        where,
        skip,
        take,
        orderBy: { orderDate: "desc" },
        include: {
          customers: {
            select: {
              customerNumber: true,
              customerName: true,
              country: true,
            },
          },
          orderdetails: {
            include: {
              products: {
                select: {
                  productCode: true,
                  productName: true,
                  productLine: true,
                  buyPrice: true,
                  MSRP: true,
                },
              },
            },
          },
        },
      }),
      prisma.orders.count({ where }),
    ]);

    // ── Shape the response ────────────────────────────────────────────────────
    const results = orders.map((order) => ({
      orderNumber: order.orderNumber,
      orderDate: order.orderDate,
      requiredDate: order.requiredDate,
      shippedDate: order.shippedDate,
      status: order.status,
      comments: order.comments,
      customer: order.customers,
      items: order.orderdetails.map((d) => ({
        productCode: d.products.productCode,
        productName: d.products.productName,
        productLine: d.products.productLine,
        quantityOrdered: d.quantityOrdered,
        priceEach: d.priceEach,
        buyPrice: d.products.buyPrice,
        MSRP: d.products.MSRP,
        lineTotal: Number(d.priceEach) * d.quantityOrdered,
      })),
    }));

    res.json({
      success: true,
      data: results,
      pagination: {
        page: Math.max(parseInt(page) || 1, 1),
        limit: take,
        total,
        totalPages: Math.ceil(total / take),
      },
    });
  } catch (error) {
    console.error("Search error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};
