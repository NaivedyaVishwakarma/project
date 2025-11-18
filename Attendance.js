// models/Attendance.js
import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  date: { type: String, required: true }, // YYYY-MM-DD
  status: { type: String, enum: ["Present", "Absent", "Late"], required: true },
  subject: { type: String },
  markedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  createdAt: { type: Date, default: Date.now }
});

attendanceSchema.index({ userId: 1, date: 1, subject: 1 }, { unique: false });

export default mongoose.model("Attendance", attendanceSchema);
