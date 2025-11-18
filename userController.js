// controllers/userController.js
import Notification from "../models/Notification.js";
import User from "../models/User.js";

export const getProfile = async (req, res) => {
  try {
    const user = req.user;
    return res.json({ user });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const updates = req.body;
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select("-password");
    return res.json({ user });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

export const createNotification = async (req, res) => {
  try {
    const { userId, title, message, meta } = req.body;
    const note = new Notification({ userId, title, message, meta });
    await note.save();
    return res.status(201).json({ note });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

export const getNotifications = async (req, res) => {
  try {
    const userId = req.user._id;
    const nots = await Notification.find({
      $or: [{ userId }, { userId: { $exists: false } }, { userId: null }]
    }).sort({ createdAt: -1 });
    return res.json({ notifications: nots });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

export const markNotificationRead = async (req, res) => {
  try {
    const { id } = req.params;
    const n = await Notification.findByIdAndUpdate(id, { read: true }, { new: true });
    return res.json({ notification: n });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
