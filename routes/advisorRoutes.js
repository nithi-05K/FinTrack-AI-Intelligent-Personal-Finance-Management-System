const express = require('express');
const router = express.Router();

const { analyzeSpending } = require('../controllers/advisorController');
const { protect } = require('../middleware/authMiddleware');

// All AI Advisor endpoints require valid HttpOnly JWT authentication
router.use(protect);

// Generate personalized spending advice using the authenticated user's MongoDB records
router.post('/analyze', analyzeSpending);

module.exports = router;
