import User from "../models/User.js";
import bcrypt from "bcryptjs";
import { isValidEmail, validatePassword } from "../utils/password.js";

const allowedPermissions = ["CAN_EDIT_EXPENSE", "CAN_DELETE_EXPENSE"];

const publicUser = (user) => ({
  id: String(user._id),
  name: user.name,
  email: user.email,
  role: user.role,
  permissions: Array.isArray(user.permissions) ? user.permissions : [],
  image: user.image || null,
});

export const createUser = async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const role = req.body.role === "ADMIN" ? "ADMIN" : "USER";
    const permissions = Array.isArray(req.body.permissions)
      ? req.body.permissions.filter((permission) =>
          allowedPermissions.includes(permission)
        )
      : [];

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Name, email and password are required" });
    }

    if (name.length > 80) {
      return res
        .status(400)
        .json({ message: "Name must be at most 80 characters" });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ message: "A valid email is required" });
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      return res.status(400).json({ message: passwordError });
    }

    if (await User.findOne({ email })) {
      return res.status(400).json({ message: "User already exists" });
    }

    const user = await User.create({
      name,
      email,
      password: await bcrypt.hash(password, 10),
      role,
      permissions,
      image: req.file ? `/uploads/${req.file.filename}` : undefined,
    });

    return res.status(201).json({
      message: "User created successfully",
      user: publicUser(user),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password -refreshToken");
    return res.json(users);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select(
      "-password -refreshToken"
    );

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.json({ user: publicUser(user) });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const updateMe = async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();

    if (!name || !email) {
      return res.status(400).json({ message: "Name and email are required" });
    }

    if (name.length > 80) {
      return res
        .status(400)
        .json({ message: "Name must be at most 80 characters" });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ message: "A valid email is required" });
    }

    const emailTaken = await User.findOne({
      email,
      _id: { $ne: req.user._id },
    });

    if (emailTaken) {
      return res.status(400).json({ message: "Email is already in use" });
    }

    const updates = { name, email };

    if (req.file) {
      updates.image = `/uploads/${req.file.filename}`;
    } else if (String(req.body.removeImage) === "true") {
      updates.image = "";
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    }).select("-password -refreshToken");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.json({
      message: "Profile updated successfully",
      user: publicUser(user),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
