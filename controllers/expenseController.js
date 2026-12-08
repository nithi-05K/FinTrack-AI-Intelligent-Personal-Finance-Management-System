const mongoose = require("mongoose");
const Expense = require("../models/Expense");
const { EXPENSE_CATEGORIES, INCOME_CATEGORIES, PAYMENT_METHODS } = Expense;

// Helper: Validate transaction payload
const validateTransactionPayload = (payload, isUpdate = false) => {
    const { title, amount, type, category, description, date, paymentMethod } = payload;

    // Title validation
    if (!isUpdate || title !== undefined) {
        if (!title || typeof title !== "string" || !title.trim()) {
            return "Transaction title is required and cannot be empty";
        }
    }

    // Amount validation
    if (!isUpdate || amount !== undefined) {
        const numAmount = Number(amount);
        if (amount === undefined || amount === null || isNaN(numAmount) || !Number.isFinite(numAmount) || numAmount <= 0) {
            return "Amount must be a positive finite number greater than 0";
        }
    }

    // Type validation
    if (!isUpdate || type !== undefined) {
        if (!type || !["income", "expense"].includes(type)) {
            return "Transaction type must be either 'income' or 'expense'";
        }
    }

    // Category validation
    const transactionType = type || (payload.type);
    if (category !== undefined && category !== null && category !== "") {
        const allowedCategories = transactionType === "income" 
            ? [...INCOME_CATEGORIES, "Uncategorized", "Other"] 
            : [...EXPENSE_CATEGORIES, "Uncategorized", "Other"];

        if (!allowedCategories.includes(category)) {
            return `Category '${category}' is not valid for transaction type '${transactionType || "expense"}'`;
        }
    }

    // Date validation
    if (date !== undefined && date !== null && date !== "") {
        const parsedDate = new Date(date);
        if (isNaN(parsedDate.getTime())) {
            return "Date must be a valid date format (e.g., YYYY-MM-DD)";
        }
    }

    // Payment method validation
    if (paymentMethod !== undefined && paymentMethod !== null && paymentMethod !== "") {
        if (!PAYMENT_METHODS.includes(paymentMethod) && paymentMethod !== "Other") {
            return `Invalid payment method. Allowed values: ${PAYMENT_METHODS.join(", ")}`;
        }
    }

    // Description validation
    if (description !== undefined && description !== null) {
        if (typeof description !== "string" || description.length > 500) {
            return "Description must be a string and cannot exceed 500 characters";
        }
    }

    return null;
};

// Helper to set no-store cache control
const setNoCacheHeaders = (res) => {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
};

// POST /api/expenses/add and POST /api/expenses (Protected)
const addExpense = async (req, res) => {
    try {
        setNoCacheHeaders(res);
        const { title, amount, type, category, description, date, paymentMethod } = req.body;

        const validationError = validateTransactionPayload(req.body, false);
        if (validationError) {
            return res.status(400).json({
                message: validationError,
            });
        }

        // Format clean date string (YYYY-MM-DD)
        let formattedDate = new Date().toISOString().split("T")[0];
        if (date && date.trim()) {
            const d = new Date(date);
            formattedDate = d.toISOString().split("T")[0];
        }

        const fallbackCategory = category && category.trim() 
            ? category.trim() 
            : (type === "income" ? "Salary" : "Other");

        // Enforce transaction ownership using req.user._id
        const expense = await Expense.create({
            title: title.trim(),
            amount: Number(amount),
            type,
            userId: req.user._id,
            category: fallbackCategory,
            description: description ? description.trim() : "",
            date: formattedDate,
            paymentMethod: paymentMethod && paymentMethod.trim() ? paymentMethod.trim() : "Other",
        });

        res.status(201).json({
            message: "Expense added successfully",
            expense,
        });
    } catch (error) {
        console.error("Add expense error:", error.message);
        res.status(500).json({
            message: "Server Error",
            error: error.message,
        });
    }
};

// GET /api/expenses (Protected: scoped strictly to req.user._id)
const getExpenses = async (req, res) => {
    try {
        setNoCacheHeaders(res);

        // Strict user tenant isolation: only return records owned by the authenticated user
        const expenses = await Expense.find({ userId: req.user._id }).sort({ date: -1, createdAt: -1 });

        res.status(200).json(expenses);
    } catch (error) {
        console.error("Get expenses error:", error.message);
        res.status(500).json({
            message: "Server Error",
            error: error.message,
        });
    }
};

// PUT /api/expenses/:id (Protected: enforces userId ownership)
const updateExpense = async (req, res) => {
    try {
        setNoCacheHeaders(res);
        const { id } = req.params;

        // Reject invalid MongoDB ObjectId format
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid transaction ID format",
            });
        }

        // Enforce ownership: query must match BOTH _id and userId
        const existingExpense = await Expense.findOne({ _id: id, userId: req.user._id });
        if (!existingExpense) {
            return res.status(404).json({
                message: "Expense not found",
            });
        }

        const validationError = validateTransactionPayload(
            { ...req.body, type: req.body.type || existingExpense.type }, 
            true
        );
        if (validationError) {
            return res.status(400).json({
                message: validationError,
            });
        }

        const { title, amount, type, category, description, date, paymentMethod } = req.body;

        if (title !== undefined) existingExpense.title = title.trim();
        if (amount !== undefined) existingExpense.amount = Number(amount);
        if (type !== undefined) existingExpense.type = type;
        if (category !== undefined) existingExpense.category = category.trim();
        if (description !== undefined) existingExpense.description = description.trim();
        if (date !== undefined) {
            const d = new Date(date);
            existingExpense.date = !isNaN(d.getTime()) ? d.toISOString().split("T")[0] : existingExpense.date;
        }
        if (paymentMethod !== undefined) existingExpense.paymentMethod = paymentMethod.trim();

        const updatedExpense = await existingExpense.save();

        res.status(200).json({
            message: "Expense updated successfully",
            expense: updatedExpense,
        });
    } catch (error) {
        console.error("Update expense error:", error.message);
        res.status(500).json({
            message: "Server Error",
            error: error.message,
        });
    }
};

// DELETE /api/expenses/:id (Protected: enforces userId ownership)
const deleteExpense = async (req, res) => {
    try {
        setNoCacheHeaders(res);
        const { id } = req.params;

        // Reject invalid MongoDB ObjectId format
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid transaction ID format",
            });
        }

        // Enforce ownership: only delete if document belongs to req.user._id
        const expense = await Expense.findOneAndDelete({ _id: id, userId: req.user._id });

        if (!expense) {
            return res.status(404).json({
                message: "Expense not found",
            });
        }

        res.status(200).json({
            message: "Expense deleted successfully",
        });
    } catch (error) {
        console.error("Delete expense error:", error.message);
        res.status(500).json({
            message: "Server Error",
            error: error.message,
        });
    }
};

module.exports = {
    addExpense,
    getExpenses,
    updateExpense,
    deleteExpense,
    validateTransactionPayload,
};
