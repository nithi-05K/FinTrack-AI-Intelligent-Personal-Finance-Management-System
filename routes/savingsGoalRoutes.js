const express = require('express');
const router = express.Router();

const {
  addGoal,
  getGoals,
  updateGoal,
  deleteGoal,
  addContribution,
} = require('../controllers/savingsGoalController');
const { protect } = require('../middleware/authMiddleware');

// All savings goal routes require authentication
router.use(protect);

// Create a goal
router.post('/', addGoal);
router.post('/add', addGoal); // alias

// Get all goals for the user
router.get('/', getGoals);

// Update a goal by ID
router.put('/:id', updateGoal);

// Delete a goal by ID
router.delete('/:id', deleteGoal);

// Add contribution to a goal
router.post('/:id/contributions', addContribution);

module.exports = router;

