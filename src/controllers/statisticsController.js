import prisma from "../db.js";

/**
 * GET /api/statistics/revenue
 *
 * Returns revenue data aggregated three ways so the frontend can render:
 *   1. Bar Chart   — revenue by product line
 *   2. Line Chart  — revenue over time (monthly)
 *   3. Pivot Table — revenue by customer
 *
 * Revenue formula:  priceEach × quantityOrdered
 *   (priceEach is the actual sale price recorded per order line)
 *
 * We use raw SQL for the time-series aggregation because Prisma's groupBy
 * doesn't directly support date functions like YEAR() / MONTH(). For the
 * other two we can use Prisma's typed API.
 */
export const getRevenue = async (req, res) => {
  try {
    // Run all three aggregations in parallel for performance
    const [byProductLine, byTime, byCustomer] = await Promise.all([
      revenueByProductLine(),
      revenueByTime(),
      revenueByCustomer(),
    ]);

    res.json({
      success: true,
      data: {
        byProductLine,
        byTime,
        byCustomer,
      },
    });
  } catch (error) {
    console.error("Statistics error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── 1. Revenue by Product Line ───────────────────────────────────────────────
// Groups all order details by their product's productLine and sums revenue.
// Perfect for a Bar Chart.
async function revenueByProductLine() {
  const rows = await prisma.$queryRaw`
    SELECT
      p.productLine,
      ROUND(SUM(od.priceEach * od.quantityOrdered), 2) AS revenue,
      SUM(od.quantityOrdered)                           AS totalQuantity,
      COUNT(DISTINCT o.orderNumber)                     AS orderCount
    FROM orderdetails od
    JOIN products p  ON od.productCode = p.productCode
    JOIN orders   o  ON od.orderNumber = o.orderNumber
    GROUP BY p.productLine
    ORDER BY revenue DESC
  `;

  // Convert BigInt/Decimal values to plain numbers for JSON serialization
  return rows.map((r) => ({
    productLine: r.productLine,
    revenue: Number(r.revenue),
    totalQuantity: Number(r.totalQuantity),
    orderCount: Number(r.orderCount),
  }));
}

// ─── 2. Revenue over Time (Monthly) ──────────────────────────────────────────
// Groups by YEAR-MONTH for a Line Chart showing revenue trends.
async function revenueByTime() {
  const rows = await prisma.$queryRaw`
    SELECT
      YEAR(o.orderDate)  AS year,
      MONTH(o.orderDate) AS month,
      ROUND(SUM(od.priceEach * od.quantityOrdered), 2) AS revenue,
      COUNT(DISTINCT o.orderNumber)                     AS orderCount
    FROM orderdetails od
    JOIN orders o ON od.orderNumber = o.orderNumber
    GROUP BY YEAR(o.orderDate), MONTH(o.orderDate)
    ORDER BY year ASC, month ASC
  `;

  return rows.map((r) => ({
    year: Number(r.year),
    month: Number(r.month),
    // Provide a formatted label the frontend can use directly
    label: `${r.year}-${String(r.month).padStart(2, "0")}`,
    revenue: Number(r.revenue),
    orderCount: Number(r.orderCount),
  }));
}

// ─── 3. Revenue by Customer ──────────────────────────────────────────────────
// Aggregates per customer for a Pivot Table view.  Returns the top 50
// customers by revenue to keep the payload reasonable.
async function revenueByCustomer() {
  const rows = await prisma.$queryRaw`
    SELECT
      c.customerNumber,
      c.customerName,
      c.country,
      ROUND(SUM(od.priceEach * od.quantityOrdered), 2) AS revenue,
      SUM(od.quantityOrdered)                           AS totalQuantity,
      COUNT(DISTINCT o.orderNumber)                     AS orderCount
    FROM orderdetails od
    JOIN orders   o ON od.orderNumber = o.orderNumber
    JOIN customers c ON o.customerNumber = c.customerNumber
    GROUP BY c.customerNumber, c.customerName, c.country
    ORDER BY revenue DESC
    LIMIT 50
  `;

  return rows.map((r) => ({
    customerNumber: Number(r.customerNumber),
    customerName: r.customerName,
    country: r.country,
    revenue: Number(r.revenue),
    totalQuantity: Number(r.totalQuantity),
    orderCount: Number(r.orderCount),
  }));
}
