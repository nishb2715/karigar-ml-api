import express from "express";
import {
  recommendGift,
  autoTag,
  searchVendors,
  summarizeVendor,
} from "../controllers/aiController.js";

const router = express.Router();

// POST /api/recommend   — AI gift recommender (CORE FEATURE)
router.post("/recommend", recommendGift);

// POST /api/autotag     — auto-tag a vendor's product
router.post("/autotag", autoTag);

// POST /api/search      — semantic vendor search
router.post("/search", searchVendors);

// POST /api/summarize   — generate a warm vendor description
router.post("/summarize", summarizeVendor);

export default router;
