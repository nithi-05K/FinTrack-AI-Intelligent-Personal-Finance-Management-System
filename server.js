// Load environment variables first
require("dotenv").config();

// Core imports
const express = require("express");
const dns = require('dns');
const mongoose = require("mongoose");
const cors = require("cors");
const cookieParser = require("cookie-parser");

// Optional local DNS override for MongoDB SRV lookups
if (process.env.MONGODB_DNS_SERVERS) {
  const servers = process.env.MONGODB_DNS_SERVERS
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
  // Basic validation: ensure each entry looks like an IP address (IPv4 or IPv6)
  const ipV4Regex = /^(\d{1,3}\.){3}\d{1,3}$/;
  const ipV6Regex = /^([0-9a-fA-F]{0,4}:){2,7}[0-9a-fA-F]{0,4}$/;
  const invalid = servers.find(s => !(ipV4Regex.test(s) || ipV6Regex.test(s)));
  if (invalid) {
    console.error(`FATAL ERROR: Invalid DNS server address '${invalid}' in MONGODB_DNS_SERVERS`);
    process.exit(1);
  }
  try {
    dns.setServers(servers);
    console.log('Custom DNS servers set for MongoDB SRV lookups:', servers.join(', '));
  } catch (e) {
    console.error('FATAL ERROR: Failed to set custom DNS servers:', e.message);
    process.exit(1);
  }
}

// Verify critical environment variables at startup
if (!process.env.JWT_SECRET) {
  console.error("FATAL ERROR: JWT_SECRET environment variable is missing.");
  process.exit(1);
}

// Middleware and route imports
const { csrfProtection, getAllowedOrigins } = require("./middleware/authMiddleware");
const expenseRoutes = require("./routes/expenseRoutes");
const userRoutes = require("./routes/userRoutes");

// Initialize Express app
const app = express();

// Whitelist CORS configuration with credentials support
const allowedOrigins = getAllowedOrigins();
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. mobile apps, curl, or same-origin server calls)
      if (!origin || allowedOrigins.includes(origin.replace(/\/+$/, ""))) {
        callback(null, true);
      } else {
        const err = new Error(`Origin '${origin}' not allowed by CORS policy`);
        err.status = 403;
        callback(err);
      }
    },
    credentials: true,
  })
);

// CORS error handler: return 403 JSON instead of default 500 HTML stack trace
app.use((err, req, res, next) => {
  if (err.message && err.message.includes("not allowed by CORS policy")) {
    return res.status(403).json({ message: err.message });
  }
  next(err);
});

app.use(express.json());
app.use(cookieParser());

// Health check endpoint
app.get("/", (req, res) => {
  res.send("FinTrack AI API Running");
});

// Mount routes with CSRF protection on state-changing requests
app.use("/api/users", csrfProtection, userRoutes);
app.use("/api/expenses", csrfProtection, expenseRoutes);
app.use("/api/budgets", csrfProtection, require("./routes/budgetRoutes"));
app.use("/api/savings-goals", csrfProtection, require("./routes/savingsGoalRoutes"));
app.use("/api/advisor", csrfProtection, require("./routes/advisorRoutes"));
app.use("/api/analytics", csrfProtection, require("./routes/analyticsRoutes"));
// Duplicate route registrations (kept as originally present)
app.use("/api/users", csrfProtection, userRoutes);
app.use("/api/expenses", csrfProtection, expenseRoutes);

// Connect to MongoDB Atlas and start server
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected");
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error);
  });
