const mongoose = require("mongoose");

const EXPENSE_CATEGORIES = [
    "Food",
    "Transportation",
    "Shopping",
    "Education",
    "Healthcare",
    "Entertainment",
    "Bills and Utilities",
    "Housing and Rent",
    "Travel",
    "Personal Care",
    "Other",
];

const INCOME_CATEGORIES = [
    "Salary",
    "Freelancing",
    "Business",
    "Investments",
    "Gifts",
    "Other",
];

const PAYMENT_METHODS = [
    "Cash",
    "UPI",
    "Debit Card",
    "Credit Card",
    "Bank Transfer",
    "Other",
];

const expenseSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Title is required"],
            trim: true,
        },

        amount: {
            type: Number,
            required: [true, "Amount is required"],
            min: [0.01, "Amount must be greater than zero"],
        },

        type: {
            type: String,
            enum: {
                values: ["income", "expense"],
                message: "Type must be either income or expense",
            },
            required: [true, "Type is required"],
        },

        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: false, // Optional to preserve legacy records
            index: true,
        },

        category: {
            type: String,
            trim: true,
            default: "Uncategorized",
        },

        description: {
            type: String,
            trim: true,
            maxlength: [500, "Description cannot exceed 500 characters"],
            default: "",
        },

        date: {
            type: String,
            trim: true,
            default: () => new Date().toISOString().split("T")[0],
        },

        paymentMethod: {
            type: String,
            trim: true,
            enum: {
                values: [...PAYMENT_METHODS, "Other", "Uncategorized", ""],
                message: "Invalid payment method",
            },
            default: "Other",
        },
    },
    {
        timestamps: true,
    }
);

const Expense = mongoose.models.Expense || mongoose.model("Expense", expenseSchema);

module.exports = Expense;
module.exports.EXPENSE_CATEGORIES = EXPENSE_CATEGORIES;
module.exports.INCOME_CATEGORIES = INCOME_CATEGORIES;
module.exports.PAYMENT_METHODS = PAYMENT_METHODS;
