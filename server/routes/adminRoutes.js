import express from "express";
import { getAdminStats, adjustUserCredits } from "../controllers/adminController.js";
import { protect } from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/adminMiddleware.js";

const router = express.Router();
router.use(protect, requireAdmin);

router.get("/stats", getAdminStats);
router.post("/adjust-credits", adjustUserCredits);

export default router;
