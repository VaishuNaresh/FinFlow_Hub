import mongoose from "mongoose";
import ExcelJS from "exceljs";
import Income from "../models/Income.js";

const parseAmount = (value) => {
  const amount = Number(value);
  return Number.isFinite(amount) && amount >= 0 ? amount : null;
};

const parseDate = (value) => {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) return null;
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  if (date > today) return null;
  return date;
};

export const createIncome = async (req, res) => {
  try {
    const source = String(req.body.source || "").trim();
    const amount = parseAmount(req.body.amount);
    const date = parseDate(req.body.date);

    if (!source || amount === null) {
      return res.status(400).json({
        message: "A valid source and amount are required",
      });
    }
    if (!date) {
      return res.status(400).json({ message: "Date cannot be in the future" });
    }

    const income = await Income.create({
      icon: String(req.body.icon || "💰"),
      source,
      amount,
      date,
      user: req.user._id,
    });

    return res.status(201).json(income);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getIncomes = async (req, res) => {
  try {
    const incomes = await Income.find({ user: req.user._id }).sort({ date: -1 });
    return res.json(incomes);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const updateIncome = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid income id" });
    }

    const source = String(req.body.source || "").trim();
    const amount = parseAmount(req.body.amount);
    const date = parseDate(req.body.date);

    if (!source || amount === null) {
      return res.status(400).json({
        message: "A valid source and amount are required",
      });
    }
    if (!date) {
      return res.status(400).json({ message: "Date cannot be in the future" });
    }

    const income = await Income.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      {
        icon: String(req.body.icon || "💰"),
        source,
        amount,
        date,
      },
      { new: true, runValidators: true }
    );

    if (!income) {
      return res.status(404).json({ message: "Income not found" });
    }

    return res.json(income);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const deleteIncome = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid income id" });
    }

    const income = await Income.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!income) {
      return res.status(404).json({ message: "Income not found" });
    }

    return res.json({ message: "Income deleted" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const downloadIncome = async (req, res) => {
  try {
    const incomes = await Income.find({ user: req.user._id }).sort({ date: -1 });

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Income");

    sheet.columns = [
      { header: "Icon", key: "icon", width: 10 },
      { header: "Source", key: "source", width: 25 },
      { header: "Amount", key: "amount", width: 15 },
      { header: "Date", key: "date", width: 20 },
    ];

    incomes.forEach((item) => {
      sheet.addRow({
        icon: item.icon,
        source: item.source,
        amount: item.amount,
        date: item.date ? new Date(item.date).toLocaleDateString() : "",
      });
    });

    sheet.getRow(1).font = { bold: true };

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=income.xlsx"
    );

    await workbook.xlsx.write(res);
    return res.end();
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
