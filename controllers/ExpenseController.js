import mongoose from "mongoose";
import Expense from "../models/Expense.js";
import { recordAudit } from "../middleware/auditMiddleware.js";

const parseAmount = (value) => {
  const amount = Number(value);
  return Number.isFinite(amount) && amount >= 0 ? amount : null;
};

const canManage = (expense, user) => {
  const permissions = Array.isArray(user?.permissions) ? user.permissions : [];
  const isOwner = expense.createdBy?.toString() === user?._id?.toString();
  return isOwner || user?.role === "ADMIN" || permissions.includes("CAN_DELETE_EXPENSE");
};

export const createExpense = async (req, res) => {
  try {
    const title = String(req.body.title || "").trim();
    const amount = parseAmount(req.body.amount);

    if (!title || amount === null) {
      return res.status(400).json({
        message: "A valid title and amount are required",
      });
    }

    const expense = await Expense.create({
      title,
      amount,
      category: String(req.body.category || "Other").trim(),
      icon: String(req.body.icon || "💸"),
      date: req.body.date || Date.now(),
      createdBy: req.user._id,
    });

    return res.status(201).json(expense);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find({ createdBy: req.user._id }).sort({
      date: -1,
    });
    return res.json(expenses);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const deleteExpense = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid expense id" });
    }

    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    if (!canManage(expense, req.user)) {
      return res.status(403).json({ message: "Not authorized to delete this expense" });
    }

    await Expense.findByIdAndDelete(req.params.id);

    try {
      await recordAudit({
        action: "DELETE_EXPENSE",
        performedBy: req.user._id,
        targetId: req.params.id,
      });
    } catch (auditError) {
      console.error("Audit log failed:", auditError.message);
    }

    return res.json({ message: "Expense deleted" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
