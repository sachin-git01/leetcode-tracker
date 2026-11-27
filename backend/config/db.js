const dns = require("dns");
const mongoose = require("mongoose");
const User = require("../models/User");
const Problem = require("../models/Problem");

const cleanupOrphanedProblems = async () => {
  try {
    const problemUserIds = await Problem.distinct("user");
    if (problemUserIds.length === 0) return;

    const existingUsers = await User.find({ _id: { $in: problemUserIds } }).select("_id").lean();
    const validIds = new Set(existingUsers.map((u) => u._id.toString()));
    const orphanUserIds = problemUserIds.filter((id) => id && !validIds.has(id.toString()));

    if (orphanUserIds.length > 0) {
      const result = await Problem.deleteMany({ user: { $in: orphanUserIds } });
      console.log(`Cleaned up ${result.deletedCount} orphaned problems for removed user(s).`);
    }
  } catch (err) {
    console.warn("Orphaned problem cleanup warning:", err.message);
  }
};

const watchUserDeletions = () => {
  try {
    const changeStream = User.watch([{ $match: { operationType: "delete" } }]);
    changeStream.on("change", async (change) => {
      try {
        const deletedUserId = change.documentKey?._id;
        if (!deletedUserId) return;
        const result = await Problem.deleteMany({ user: deletedUserId });
        if (result.deletedCount > 0) {
          console.log(`Deleted ${result.deletedCount} problems for removed user ${deletedUserId}.`);
        }
      } catch (err) {
        console.error("Failed to cascade delete user problems:", err.message);
      }
    });
    changeStream.on("error", (err) => {
      console.warn("User deletion change stream warning:", err.message);
    });
  } catch (err) {
    console.warn("Change stream unavailable (using startup cleanup only):", err.message);
  }
};

const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/leetcode_tracker";

    // Fix for Windows DNS resolution with mongodb+srv:// (ECONNREFUSED _mongodb._tcp)
    if (uri.startsWith("mongodb+srv://")) {
      try {
        dns.setServers(["8.8.8.8", "1.1.1.1"]);
      } catch (dnsErr) {
        console.warn("DNS server override warning:", dnsErr.message);
      }
    }

    const conn = await mongoose.connect(uri);
    console.log(`MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);

    await cleanupOrphanedProblems();
    watchUserDeletions();
  } catch (error) {
    console.error("MongoDB Connection Error:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
