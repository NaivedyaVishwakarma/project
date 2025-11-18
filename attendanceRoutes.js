// routes/attendanceRoutes.js
import express from "express";
import {
  markAttendance,
  bulkMark,
  getMyAttendance,
  getStudentAttendance
} from "../controllers/attendanceController.js";
import { protect, authorizeRole } from "../middleware/auth.js";

const router = express.Router();

router.get("/me", protect, getMyAttendance);

// Faculty-only endpoints
router.post("/mark", protect, authorizeRole(["faculty"]), markAttendance);
router.post("/bulk", protect, authorizeRole(["faculty"]), bulkMark);
router.get("/student/:studentId", protect, authorizeRole(["faculty"]), getStudentAttendance);

export default router;
