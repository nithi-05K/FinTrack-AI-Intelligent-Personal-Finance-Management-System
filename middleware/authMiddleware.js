const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Approved origins for CORS and CSRF verification
const getAllowedOrigins = () => {
    const list = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5000",
        "http://127.0.0.1:5000",
    ];

    if (process.env.FRONTEND_URL) {
        // Strip trailing slash if present for strict comparison
        list.push(process.env.FRONTEND_URL.replace(/\/+$/, ""));
    }

    return list;
};

// CSRF Protection Middleware for state-changing requests
const csrfProtection = (req, res, next) => {
  // Skip CSRF validation on the public registration endpoint
  if (req.path === '/register' && req.method === 'POST') {
    return next();
  }
  // Existing logic follows

    const stateChangingMethods = ["POST", "PUT", "DELETE", "PATCH"];

    // Non-state-changing requests (GET, HEAD, OPTIONS) do not require CSRF origin validation
    if (!stateChangingMethods.includes(req.method)) {
        return next();
    }

    // 1. Validate Origin / Referer
    const originHeader = req.headers.origin;
    const refererHeader = req.headers.referer;

    let requestOrigin = "";
    if (originHeader) {
        requestOrigin = originHeader.replace(/\/+$/, "");
    } else if (refererHeader) {
        try {
            requestOrigin = new URL(refererHeader).origin.replace(/\/+$/, "");
        } catch (e) {
            requestOrigin = "";
        }
    }

    if (!requestOrigin) {
        return res.status(403).json({
            message: "Cross-site request blocked: Origin or Referer header is required for state-changing operations",
        });
    }

    const allowed = getAllowedOrigins();
    if (!allowed.includes(requestOrigin)) {
        return res.status(403).json({
            message: `Cross-site request blocked: Origin '${requestOrigin}' does not match approved origins`,
        });
    }

    // 2. Validate custom header: X-Requested-With
    // Standard HTML forms and simple cross-origin exploits cannot set custom headers without CORS preflight
    const customHeader = req.headers["x-requested-with"];
    if (!customHeader || customHeader.toLowerCase() !== "xmlhttprequest") {
        return res.status(403).json({
            message: "Cross-site request blocked: Missing required X-Requested-With security header",
        });
    }

    next();
};

// Protect Middleware (Verifies JWT exclusively from HttpOnly cookie)
const protect = async (req, res, next) => {
    try {
        // Add Cache-Control: no-store to all authenticated responses
        res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
        res.setHeader("Pragma", "no-cache");
        res.setHeader("Expires", "0");

        // Read token exclusively from HttpOnly cookie
        const token = req.cookies?.token;

        if (!token) {
            return res.status(401).json({
                message: "Not authorized, please log in",
            });
        }

        if (!process.env.JWT_SECRET) {
            console.error("FATAL: JWT_SECRET environment variable is missing.");
            return res.status(500).json({
                message: "Internal server authentication configuration error",
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.id).select("-password");

        if (!user) {
            return res.status(401).json({
                message: "User session not found or account removed",
            });
        }

        req.user = user;
        next();
    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                message: "Session expired, please log in again",
            });
        }

        return res.status(401).json({
            message: "Not authorized, session token invalid",
        });
    }
};

module.exports = {
    protect,
    csrfProtection,
    getAllowedOrigins,
};

