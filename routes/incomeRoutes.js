import express from "express";
import {
  createIncome,
  deleteIncome,
  downloadIncome,
  getIncomes,
  updateIncome,
} from "../controllers/incomeController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/download", protect, downloadIncome);
router.get("/", protect, getIncomes);
router.post("/", protect, createIncome);
router.put("/:id", protect, updateIncome);
router.delete("/:id", protect, deleteIncome);

export default router;
