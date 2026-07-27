const mongoose = require("mongoose");

const auditinfo = new mongoose.Schema(
  {
    flagged: { type: Boolean, default: false },
    reason: { type: String, default: null },
  },
  { _id: false },
);

const auditLogs = new mongoose.Schema(
  {
    prompt: {
      type: String,
      required: true,
    },
    action: {
      type: String,
      enum: ["ALLOWED", "BLOCKED"],
      required: true,
      index: true,
    },
    flags: {
      injection: { type: auditInfo, default: () => ({}) },
      pii: { type: auditInfo, default: () => ({}) },
      secrets: { type: auditInfo, default: () => ({}) },
      sql: { type: auditInfo, default: () => ({}) },
    },
    ipAddress: {
      type: String,
      required: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

const auditLogs = mongoose.model("auditLogs", auditLogSchema);
module.exports = { auditLogs };
