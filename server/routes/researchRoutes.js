import express from "express";
import {
  runWorkflowStream,
  getJobHistory,
  getJobById,
} from "../controllers/researchController.js";
import { protect } from "../middleware/authMiddleware.js";
import { checkAndDeductCredits } from "../middleware/creditMiddleware.js";

const router = express.Router();

router.post("/execute", protect, checkAndDeductCredits, runWorkflowStream);
router.get("/history", protect, getJobHistory);
router.get("/:id", protect, getJobById);

export default router;
