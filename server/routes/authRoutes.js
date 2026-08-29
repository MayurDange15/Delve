import express from "express";
import {
  googleAuth,
  demoAuth,
  getMe,
  logout,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/google", googleAuth);
router.post("/demo", demoAuth);
router.get("/me", protect, getMe);
router.post("/logout", protect, logout);

export default router;
