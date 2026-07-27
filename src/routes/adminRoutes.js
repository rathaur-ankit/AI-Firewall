const express = require("express");
const adminRouter = express.Router();
const { adminMiddleware } = require("../middlewares/adminMiddleware");
const { userMiddleware } = require("../middlewares/userMiddleware");
const {
  getLogById,
  getStats,
  getLogs,
  settings,
} = require("../controllers/adminLogs");

adminRouter.get("/logs", userMiddleware, adminMiddleware, getLogs);
adminRouter.get("/stats", userMiddleware, adminMiddleware, getStats);
adminRouter.get("/logs/:id", userMiddleware, adminMiddleware, getLogById);
adminRouter.get("/settings", userMiddleware, adminMiddleware, settings);

module.exports = { adminRouter };
