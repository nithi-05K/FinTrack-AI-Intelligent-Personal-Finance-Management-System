const express = require('express');
const router = express.Router();

const { getAnalyticsSummary } = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');

// All analytics endpoints require valid HttpOnly JWT authentication
router.use(protect);

// Month-wise financial analytics and report summary
router.get('/summary', getAnalyticsSummary);

module.exports = router;
