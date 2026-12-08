const express = require("express");
const router = express.Router();

const {
    addExpense,
    getExpenses,
    updateExpense,
    deleteExpense,
} = require("../controllers/expenseController");
const { protect } = require("../middleware/authMiddleware");

// All expense routes require valid user authentication
router.use(protect);

// Create transaction
router.post("/add", addExpense);
router.post("/", addExpense);

// Get all transactions for the authenticated user
router.get("/", getExpenses);

// Update user's transaction
router.put("/:id", updateExpense);

// Delete user's transaction
router.delete("/:id", deleteExpense);

module.exports = router;
