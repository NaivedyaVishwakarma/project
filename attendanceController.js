// controllers/attendanceController.js
import Attendance from "../models/Attendance.js";
import Notification from "../models/Notification.js";
import mongoose from "mongoose";

const SESSION_DAYS = parseInt(process.env.SESSION_DAYS || "30", 10);
const REQUIRED_PERCENT = parseInt(process.env.REQUIRED_PERCENT || "60", 10);

const daysAgoDateStr = (days) => {
  const d = new Date();
  d.setDate(d.getDate() - days + 1);
  return d.toISOString().slice(0, 10);
};

export const markAttendance = async (req, res) => {
  try {
    const marker = req.user;
    const { userId, date, status, subject } = req.body;
    if (!userId || !date || !status) return res.status(400).json({ message: "Missing fields" });

    const filter = { userId, date, subject: subject || null };
    const update = { userId, date, status, subject: subject || null, markedBy: marker._id };
    const opts = { upsert: true, new: true, setDefaultsOnInsert: true };

    const att = await Attendance.findOneAndUpdate(filter, update, opts);

    const sinceDate = daysAgoDateStr(SESSION_DAYS);
    const absentCount = await Attendance.countDocuments({
      userId: mongoose.Types.ObjectId(userId),
      date: { $gte: sinceDate },
      status: "Absent"
    });

    const requiredPresent = Math.ceil((REQUIRED_PERCENT / 100) * SESSION_DAYS);
    const allowedAbsents = SESSION_DAYS - requiredPresent;

    if (absentCount >= allowedAbsents) {
      const since = new Date();
      since.setDate(since.getDate() - SESSION_DAYS);
      const exists = await Notification.findOne({
        userId: mongoose.Types.ObjectId(userId),
        title: "Attendance Warning",
        createdAt: { $gte: since }
      });
      if (!exists) {
        await Notification.create({
          userId,
          title: "Attendance Warning",
          message: `You have ${absentCount} absent days out of ${SESSION_DAYS}. You must attend all remaining days to meet ${REQUIRED_PERCENT}% attendance.`,
          meta: { absentCount, sessionDays: SESSION_DAYS }
        });
      }
    }

    return res.json({ attendance: att, absentCount, allowedAbsents });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: err.message });
  }
};

export const bulkMark = async (req, res) => {
  try {
    const marker = req.user;
    const { entries } = req.body;
    if (!Array.isArray(entries)) return res.status(400).json({ message: "Entries should be array" });

    const results = [];
    for (const e of entries) {
      const { userId, date, status, subject } = e;
      if (!userId || !date || !status) continue;
      const filter = { userId, date, subject: subject || null };
      const update = { userId, date, status, subject: subject || null, markedBy: marker._id };
      const opts = { upsert: true, new: true, setDefaultsOnInsert: true };
      const att = await Attendance.findOneAndUpdate(filter, update, opts);

      const sinceDate = daysAgoDateStr(SESSION_DAYS);
      const absentCount = await Attendance.countDocuments({
        userId: mongoose.Types.ObjectId(userId),
        date: { $gte: sinceDate },
        status: "Absent"
      });
      const requiredPresent = Math.ceil((REQUIRED_PERCENT / 100) * SESSION_DAYS);
      const allowedAbsents = SESSION_DAYS - requiredPresent;

      if (absentCount >= allowedAbsents) {
        const since = new Date();
        since.setDate(since.getDate() - SESSION_DAYS);
        const exists = await Notification.findOne({
          userId: mongoose.Types.ObjectId(userId),
          title: "Attendance Warning",
          createdAt: { $gte: since }
        });
        if (!exists) {
          await Notification.create({
            userId,
            title: "Attendance Warning",
            message: `You have ${absentCount} absent days out of ${SESSION_DAYS}. You must attend all remaining days to meet ${REQUIRED_PERCENT}% attendance.`,
            meta: { absentCount, sessionDays: SESSION_DAYS }
          });
        }
      }

      results.push({ userId, date, status: att.status });
    }

    return res.json({ results });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: err.message });
  }
};

export const getMyAttendance = async (req, res) => {
  try {
    const userId = req.user._id;
    const sinceDate = daysAgoDateStr(SESSION_DAYS);
    const list = await Attendance.find({ userId, date: { $gte: sinceDate } }).sort({ date: -1 });
    return res.json({ attendance: list });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

export const getStudentAttendance = async (req, res) => {
  try {
    const { studentId } = req.params;
    const sinceDate = daysAgoDateStr(SESSION_DAYS);
    const list = await Attendance.find({ userId: studentId, date: { $gte: sinceDate } }).sort({ date: -1 });
    return res.json({ attendance: list });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
