// routes/userRoutes.js
import express from "express";
import {
  getProfile,
  updateProfile,
  createNotification,
  getNotifications,
  markNotificationRead
} from "../controllers/userController.js";
import { protect, authorizeRole } from "../middleware/auth.js";

const router = express.Router();

router.get("/me", protect, getProfile);
router.put("/me", protect, updateProfile);

// notifications
router.post("/notifications", protect, authorizeRole(["faculty","student"]), createNotification);
router.get("/notifications", protect, getNotifications);
router.put("/notifications/:id/read", protect, markNotificationRead);

export default router;
