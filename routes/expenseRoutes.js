import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  createExpense,
  deleteExpense,
  getExpenses,
} from "../controllers/ExpenseController.js";

const router = express.Router();

router.get("/", protect, getExpenses);
router.post("/", protect, createExpense);
router.delete("/:id", protect, deleteExpense);

export default router;
