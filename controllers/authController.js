import User from "../models/User.js";
import bcrypt from "bcryptjs";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../utils/generateTokens.js";
import { hashToken } from "../utils/hashToken.js";
import { isValidEmail, validatePassword } from "../utils/password.js";

const publicUser = (user) => ({
  id: String(user._id),
  name: user.name,
  email: user.email,
  role: user.role,
  permissions: Array.isArray(user.permissions) ? user.permissions : [],
  image: user.image || null,
});

const refreshCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/",
});

const clearRefreshCookie = (res) => {
  const { maxAge, ...options } = refreshCookieOptions();
  res.clearCookie("refreshToken", options);
};

const normalizeImagePath = (file) => {
  if (!file) return undefined;
  return `/uploads/${file.filename}`;
};

const validateCredentials = ({ name, email, password }) => {
  if (name !== undefined && !String(name).trim()) {
    return "Name is required";
  }
  if (name !== undefined && String(name).trim().length > 80) {
    return "Name must be at most 80 characters";
  }

  const normalizedEmail = String(email || "").trim().toLowerCase();
  if (!normalizedEmail) {
    return "Email is required";
  }
  if (!isValidEmail(normalizedEmail)) {
    return "A valid email is required";
  }

  if (!String(password || "")) {
    return "Password is required";
  }
  return null;
};

export const register = async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    const validationError = validateCredentials({ name, email, password });
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      return res.status(400).json({ message: passwordError });
    }

    if (await User.findOne({ email })) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "USER",
      permissions: [],
      image: normalizeImagePath(req.file),
    });

    return res.status(201).json({
      message: "User registered successfully",
      user: publicUser(newUser),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    const validationError = validateCredentials({ email, password });
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    user.refreshToken = hashToken(refreshToken);
    await user.save();

    res.cookie("refreshToken", refreshToken, refreshCookieOptions());

    return res.json({
      accessToken,
      user: publicUser(user),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const refreshAccessToken = async (req, res) => {
  const token = req.cookies?.refreshToken;

  if (!token) {
    return res.status(401).json({ message: "No refresh token" });
  }

  try {
    const decoded = verifyRefreshToken(token);
    const user = await User.findById(decoded.id);

    if (!user || user.refreshToken !== hashToken(token)) {
      clearRefreshCookie(res);
      return res.status(401).json({ message: "Refresh token revoked" });
    }

    const accessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);

    user.refreshToken = hashToken(newRefreshToken);
    await user.save();
    res.cookie("refreshToken", newRefreshToken, refreshCookieOptions());

    return res.json({ accessToken });
  } catch (error) {
    clearRefreshCookie(res);
    return res.status(403).json({ message: "Token expired or invalid" });
  }
};

export const logoutUser = async (req, res) => {
  try {
    const token = req.cookies?.refreshToken;

    if (token) {
      await User.updateOne(
        { refreshToken: hashToken(token) },
        { refreshToken: "" }
      );
    }

    clearRefreshCookie(res);
    return res.json({ message: "Logged out successfully" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
