import { Router } from "express";
import { getRevenue } from "../controllers/statisticsController.js";

const router = Router();

// GET /api/statistics/revenue
router.get("/revenue", getRevenue);

export default router;
