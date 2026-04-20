import prisma from "../db.js";

/**
 * POST /api/chat
 *
 * Receives a user question about the Classicmodels business data and
 * returns an AI-generated response.
 *
 * Request body:
 *   { "message": "Which customer has the highest revenue?" }
 *
 * This controller is designed as a plug-and-play integration point:
 *   1. It first gathers relevant business context from the database.
 *   2. It then calls an LLM API (Gemini / OpenAI) with that context.
 *   3. For now, a placeholder shows the wiring; swap in your API key later.
 */
export const chat = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Request body must include a non-empty "message" string.',
      });
    }

    // ── Step 1: Gather business context ───────────────────────────────────────
    // Fetch lightweight summaries the LLM can reference when answering.
    const [topCustomers, productLines, orderSummary] = await Promise.all([
      prisma.$queryRaw`
        SELECT c.customerName,
               ROUND(SUM(od.priceEach * od.quantityOrdered), 2) AS revenue
        FROM customers c
        JOIN orders o        ON c.customerNumber = o.customerNumber
        JOIN orderdetails od ON o.orderNumber     = od.orderNumber
        GROUP BY c.customerNumber, c.customerName
        ORDER BY revenue DESC
        LIMIT 10
      `,
      prisma.$queryRaw`
        SELECT p.productLine,
               ROUND(SUM(od.priceEach * od.quantityOrdered), 2) AS revenue
        FROM products p
        JOIN orderdetails od ON p.productCode = od.productCode
        GROUP BY p.productLine
        ORDER BY revenue DESC
      `,
      prisma.$queryRaw`
        SELECT
          (SELECT COUNT(*) FROM orders)                    AS totalOrders,
          (SELECT COUNT(*) FROM customers)                 AS totalCustomers,
          (SELECT ROUND(SUM(amount), 2) FROM payments)     AS totalPayments
      `,
    ]);

    // Format the context into a concise string for the LLM prompt
    const businessContext = buildContextString(
      topCustomers,
      productLines,
      orderSummary
    );

    // ── Step 2: Call the LLM ──────────────────────────────────────────────────
    const reply = await callLLM(message, businessContext);

    res.json({
      success: true,
      data: {
        question: message.trim(),
        answer: reply,
      },
    });
  } catch (error) {
    console.error("Chat error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function buildContextString(topCustomers, productLines, orderSummary) {
  const customers = topCustomers
    .map(
      (c) =>
        `  - ${c.customerName}: $${Number(c.revenue).toLocaleString()}`
    )
    .join("\n");

  const lines = productLines
    .map(
      (p) =>
        `  - ${p.productLine}: $${Number(p.revenue).toLocaleString()}`
    )
    .join("\n");

  const summary = orderSummary[0];

  return `
=== Classicmodels Business Summary ===

Total Orders: ${Number(summary.totalOrders)}
Total Customers: ${Number(summary.totalCustomers)}
Total Payments: $${Number(summary.totalPayments).toLocaleString()}

Top 10 Customers by Revenue:
${customers}

Revenue by Product Line:
${lines}
`.trim();
}

/**
 * Placeholder LLM call.
 *
 * Replace this function body with an actual API call to Gemini or OpenAI.
 * The function signature stays the same — just swap the implementation.
 *
 * Example env vars you'll need:
 *   LLM_PROVIDER=gemini          # or "openai"
 *   GEMINI_API_KEY=your-key
 *   OPENAI_API_KEY=your-key
 */
async function callLLM(userMessage, businessContext) {
  // ── TODO: Replace with real API call ────────────────────────────────────
  //
  // const response = await fetch("https://generativelanguage.googleapis.com/...", {
  //   method: "POST",
  //   headers: { "Content-Type": "application/json" },
  //   body: JSON.stringify({
  //     contents: [{
  //       parts: [{
  //         text: `You are a business analyst for Classicmodels.
  //                Use this data to answer: ${businessContext}
  //
  //                User question: ${userMessage}`
  //       }]
  //     }]
  //   }),
  // });
  //
  // const data = await response.json();
  // return data.candidates[0].content.parts[0].text;

  // Placeholder: echo back the question with a note
  return (
    `[AI Placeholder] You asked: "${userMessage}"\n\n` +
    `I have access to the Classicmodels database context. ` +
    `Once an LLM API key is configured, I'll provide intelligent answers.\n\n` +
    `Here's a preview of the data I can reference:\n${businessContext}`
  );
}
