const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const Expense = require("../models/Expense");
const User = require("../models/User");

// Parse command line arguments
const args = process.argv.slice(2);
const isDryRun = args.includes("--dry-run") || !args.includes("--confirm");
const targetEmailArg = args.find((a) => a.startsWith("--target-email="));
const targetEmail = targetEmailArg ? targetEmailArg.split("=")[1]?.trim() : null;

async function runMigration() {
    console.log("===============================================================");
    console.log(" FinTrack AI — Legacy Transaction Safe Migration Tool");
    console.log(" Mode:", isDryRun ? "DRY-RUN (Inspection Only — Safe)" : "EXECUTE (Live Migration)");
    console.log("===============================================================\n");

    if (!process.env.MONGO_URI) {
        console.error("ERROR: MONGO_URI environment variable is missing.");
        process.exit(1);
    }

    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to MongoDB Atlas.\n");

        // Find unassigned legacy transactions (where userId is undefined or null)
        const unassignedQuery = {
            $or: [{ userId: { $exists: false } }, { userId: null }],
        };

        const legacyTransactions = await Expense.find(unassignedQuery).lean();

        console.log(`Discovered ${legacyTransactions.length} unassigned legacy transaction(s):\n`);

        if (legacyTransactions.length === 0) {
            console.log("No unassigned legacy transactions found. All records are currently owned by users.");
            await mongoose.disconnect();
            return;
        }

        // Print inspection table
        legacyTransactions.forEach((t, i) => {
            console.log(`  ${i + 1}. [ID: ${t._id}]`);
            console.log(`     Title:          ${t.title}`);
            console.log(`     Amount:         ₹${t.amount} (${t.type})`);
            console.log(`     Category:       ${t.category || "Uncategorized"}`);
            console.log(`     Recorded Date:  ${t.date || (t.createdAt ? t.createdAt.toISOString().split("T")[0] : "—")}`);
            console.log(`     Created At:     ${t.createdAt || "—"}\n`);
        });

        if (isDryRun) {
            console.log("---------------------------------------------------------------");
            console.log(" [DRY-RUN COMPLETE]");
            console.log(" * Zero database modifications were performed.");
            console.log(" * Legacy records remain quarantined and unassigned in MongoDB Atlas.");
            console.log(" * To execute migration in the future after manual review, run:");
            console.log("   node scripts/migrateLegacyTransactions.js --target-email=<verified_user_email> --confirm");
            console.log("---------------------------------------------------------------");
            await mongoose.disconnect();
            return;
        }

        // SAFETY: If running with --confirm, validate target email
        if (!targetEmail) {
            console.error("ERROR: Target user email required. Pass --target-email=user@example.com");
            await mongoose.disconnect();
            process.exit(1);
        }

        const targetUser = await User.findOne({ email: targetEmail.toLowerCase() });
        if (!targetUser) {
            console.error(`ERROR: User with email '${targetEmail}' does not exist in the database.`);
            await mongoose.disconnect();
            process.exit(1);
        }

        console.log(`Target User Verified: ${targetUser.name} (${targetUser.email}) [ID: ${targetUser._id}]\n`);

        // Step 1: Automated Backup Snapshot before any write
        const backupsDir = path.join(__dirname, "..", "backups");
        if (!fs.existsSync(backupsDir)) {
            fs.mkdirSync(backupsDir, { recursive: true });
        }

        const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
        const backupFilePath = path.join(backupsDir, `legacy_transactions_${timestamp}.backup.json`);

        fs.writeFileSync(backupFilePath, JSON.stringify(legacyTransactions, null, 2), "utf8");
        console.log(`Pre-migration backup safely created at:\n${backupFilePath}\n`);

        // Step 2: Atomic Update
        const updateResult = await Expense.updateMany(unassignedQuery, {
            $set: { userId: targetUser._id },
        });

        console.log(`Migration Complete: Successfully assigned ${updateResult.modifiedCount} transaction(s) to ${targetUser.email}.`);

        await mongoose.disconnect();
    } catch (error) {
        console.error("Migration error:", error.message);
        process.exit(1);
    }
}

// Execute script if run directly
if (require.main === module) {
    runMigration();
}

module.exports = runMigration;

