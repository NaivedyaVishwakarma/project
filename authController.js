
// controllers/authController.js
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

const signToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.TOKEN_EXPIRES_IN || "1d"
  });


// ===============================
// ⭐ REGISTER CONTROLLER
// ===============================
export const register = async (req, res) => {
  try {
    const {
      email,
      password,
      name,
      role,

      // Student fields
      enrollmentNo,
      degree,
      branch,
      section,
      year,
      sem,

      // Faculty fields
      subject,
      teachYear,
      teachSem,
      teachSection
    } = req.body;

    // Basic required fields
    if (!email || !password || !name || !role) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Check if email already exists
    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: "Email already registered" });
    }

    // Hash password
    const hashed = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = new User({
      email,
      password: hashed,
      name,
      role,

      // Student fields
      enrollmentNo,
      degree,
      branch,
      section,
      year,
      sem,

      // Faculty fields
      subject,
      teachYear,
      teachSem,
      teachSection
    });

    await newUser.save();

    return res.status(201).json({ message: "Registered successfully" });

  } catch (err) {
    console.error("REGISTER ERROR:", err);
    return res.status(500).json({ message: err.message });
  }
};


// ===============================
// ⭐ LOGIN CONTROLLER
// ===============================
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ message: "Missing credentials" });

    // Find user
    const user = await User.findOne({ email });
    if (!user)
      return res.status(404).json({ message: "User not found" });

    // Compare password
    const match = await bcrypt.compare(password, user.password);
    if (!match)
      return res.status(400).json({ message: "Invalid credentials" });

    // Create token
    const token = signToken(user._id);

    const userSafe = user.toObject();
    delete userSafe.password; // remove password before sending

    return res.json({ token, user: userSafe });

  } catch (err) {
    console.error("LOGIN ERROR:", err);
    return res.status(500).json({ message: err.message });
  }
};
