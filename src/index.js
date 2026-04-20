import "dotenv/config";
import express from "express";
import cors from "cors";
import prisma from "./db.js";

// ── Route imports ─────────────────────────────────────────────────────────────
import searchRoutes from "./routes/searchRoutes.js";
import statisticsRoutes from "./routes/statisticsRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";

const app = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ─────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── Routes ─────────────────────────────────────────────────────────────────────

// Health check — verifies DB connectivity
app.get("/api/health", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      status: "ok",
      message: "Server is running and database connection is healthy.",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Database connection error:", error);
    res.status(503).json({
      status: "error",
      message: "Database connection failed.",
      error: error.message,
    });
  }
});

// Feature routes
app.use("/api/search", searchRoutes);
app.use("/api/statistics", statisticsRoutes);
app.use("/api/chat", chatRoutes);

// ── Start Server ───────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📡 Endpoints:`);
  console.log(`   GET  /api/health`);
  console.log(`   GET  /api/search?customerName=&productName=&startDate=&endDate=`);
  console.log(`   GET  /api/statistics/revenue`);
  console.log(`   POST /api/chat`);
});
