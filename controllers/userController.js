const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const JWT_EXPIRES_IN = "7d";
const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

// Explicit cookie options
const getCookieOptions = () => {
    const isProduction = process.env.NODE_ENV === "production";
    return {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? (process.env.COOKIE_SAMESITE || "none") : "lax",
        path: "/",
        maxAge: COOKIE_MAX_AGE_MS,
    };
};

const getClearCookieOptions = () => {
    const isProduction = process.env.NODE_ENV === "production";
    return {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? (process.env.COOKIE_SAMESITE || "none") : "lax",
        path: "/",
    };
};

// POST /api/users/register
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Input validation
        if (!name || typeof name !== "string" || !name.trim() || name.trim().length < 2) {
            return res.status(400).json({
                message: "Please enter a valid name (at least 2 characters)",
            });
        }

        if (!email || typeof email !== "string" || !email.trim()) {
            return res.status(400).json({
                message: "Please enter a valid email address",
            });
        }

        const normalizedEmail = email.toLowerCase().trim();
        const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/;
        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                message: "Please enter a valid email address format",
            });
        }

        if (!password || typeof password !== "string" || password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters long",
            });
        }

        // Check for existing user
        const existingUser = await User.findOne({ email: normalizedEmail });
        if (existingUser) {
            return res.status(400).json({
                message: "An account with this email already exists",
            });
        }

        // Secure password hashing with salt work factor 10
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
        });

        // Issue JWT token exclusively via HttpOnly cookie
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
            expiresIn: JWT_EXPIRES_IN,
        });

        res.cookie("token", token, getCookieOptions());
        res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");

        // Respond with user metadata only (NO password hash, NO JWT token in JSON)
        res.status(201).json({
            message: "User registered successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
            },
        });
    } catch (error) {
        console.error("Register user error:", error);
        // Catch duplicate key error if race condition occurs
        if (error.code === 11000) {
            return res.status(400).json({
                message: "An account with this email already exists",
            });
        }

        res.status(500).json({
            message: "Server error during registration",
        });
    }
};

// POST /api/users/login
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Please provide both email and password",
            });
        }

        const normalizedEmail = email.toLowerCase().trim();
        const user = await User.findOne({ email: normalizedEmail });

        if (!user) {
            return res.status(400).json({
                message: "Invalid email or password",
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid email or password",
            });
        }

        // Issue JWT token exclusively via HttpOnly cookie
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
            expiresIn: JWT_EXPIRES_IN,
        });

        res.cookie("token", token, getCookieOptions());
        res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");

        // Respond with user metadata only (NO password hash, NO JWT token in JSON)
        res.status(200).json({
            message: "Login successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
            },
        });
    } catch (error) {
        console.error("Login user error:", error);
        res.status(500).json({
            message: "Server error during login",
        });
    }
};

// POST /api/users/logout
const logoutUser = async (req, res) => {
    try {
        // Clear cookie using exact matching options
        res.clearCookie("token", getClearCookieOptions());
        res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");

        res.status(200).json({
            message: "Logged out successfully",
        });
    } catch (error) {
        console.error("Logout user error:", error);
        res.status(500).json({
            message: "Server error during logout",
        });
    }
};

// GET /api/users/me (Protected: verifies active session from HttpOnly cookie)
const getMe = async (req, res) => {
    try {
        res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");

        res.status(200).json({
            user: {
                id: req.user._id,
                name: req.user.name,
                email: req.user.email,
            },
        });
    } catch (error) {
        console.error("GetMe error:", error);
        res.status(500).json({
            message: "Server error retrieving user profile",
        });
    }
};

module.exports = {
    registerUser,
    loginUser,
    logoutUser,
    getMe,
    getCookieOptions,
    getClearCookieOptions,
};
