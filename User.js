// models/User.js
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  role: { type: String, required: true, enum: ["student", "faculty"] },

  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },

  mobile: { type: String },

  // Student
  enrollmentNo: { type: String },
  degree: { type: String },
  branch: { type: String },
  section: { type: String },
  year: { type: String },
  sem: { type: String },

  // Faculty
  subject: { type: String },
  teachYear: { type: String },
  teachSem: { type: String },
  teachSection: { type: String },

  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("User", userSchema);
