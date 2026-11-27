const mongoose = require("mongoose");
const Problem = require("./Problem");

const userSchema = new mongoose.Schema(
  {
    googleId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    picture: {
      type: String,
      default: ""
    },
    totalSolved: {
      type: Number,
      default: 0
    },
    easyCount: {
      type: Number,
      default: 0
    },
    mediumCount: {
      type: Number,
      default: 0
    },
    hardCount: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

async function cascadeDeleteProblemsForQuery() {
  const users = await this.model.find(this.getFilter()).select("_id").lean();
  const userIds = users.map((u) => u._id);
  if (userIds.length > 0) {
    await Problem.deleteMany({ user: { $in: userIds } });
  }
}

// Cascade delete all problems when a user is deleted via Mongoose
userSchema.pre("findOneAndDelete", cascadeDeleteProblemsForQuery);
userSchema.pre("deleteOne", { document: false, query: true }, cascadeDeleteProblemsForQuery);
userSchema.pre("deleteMany", cascadeDeleteProblemsForQuery);
userSchema.pre("deleteOne", { document: true, query: false }, async function () {
  await Problem.deleteMany({ user: this._id });
});

module.exports = mongoose.model("User", userSchema);
