import { Router } from "express";
import { search } from "../controllers/searchController.js";

const router = Router();

// GET /api/search?customerName=...&productName=...&startDate=...&endDate=...&page=1&limit=20
router.get("/", search);

export default router;
