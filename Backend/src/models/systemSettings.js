const mongoose = require("mongoose");

const systemConfigSchema = new mongoose.Schema(
  {
    configId: {
      type: String,
      default: "global_settings",
      unique: true,
    },
    scannersEnabled: {
      injection: { type: Boolean, default: true },
      pii: { type: Boolean, default: true },
      secrets: { type: Boolean, default: true },
      sql: { type: Boolean, default: true },
    },
    injectionThreshold: {
      type: Number,
      default: 0.85,
      min: 0.1,
      max: 0.99,
    },
  },
  {
    timestamps: true,
  },
);

const settings = mongoose.model("SystemConfig", systemConfigSchema);
module.exports = { settings };
