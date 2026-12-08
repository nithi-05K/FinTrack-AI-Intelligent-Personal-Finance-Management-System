const express = require("express");
const router = express.Router();

const {
    registerUser,
    loginUser,
    logoutUser,
    getMe,
} = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");

// Public authentication routes
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);

// Protected session verification route
router.get("/me", protect, getMe);

module.exports = router;
