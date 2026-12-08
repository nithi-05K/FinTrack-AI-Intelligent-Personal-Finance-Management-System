const express = require('express');
const router = express.Router();

const { addBudget, getBudgets, updateBudget, deleteBudget } = require('../controllers/budgetController');
const { protect } = require('../middleware/authMiddleware');

// All budget routes require authentication
router.use(protect);

// Create a budget
router.post('/', addBudget);
router.post('/add', addBudget); // alias for consistency

// Get all budgets for the user
router.get('/', getBudgets);

// Update a budget by ID
router.put('/:id', updateBudget);

// Delete a budget by ID
router.delete('/:id', deleteBudget);

module.exports = router;

