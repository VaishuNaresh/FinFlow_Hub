import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRole } from "../middleware/roleMiddleware.js";
import upload from "../middleware/multerMiddleware.js";
import {
  createUser,
  getAllUsers,
  getMe,
  updateMe,
} from "../controllers/userController.js";

const router = express.Router();

router.get("/me", protect, getMe);
router.put("/me", protect, upload.single("image"), updateMe);

router.post("/", protect, authorizeRole("ADMIN"), upload.single("image"), createUser);
router.get("/", protect, authorizeRole("ADMIN"), getAllUsers);

export default router;
