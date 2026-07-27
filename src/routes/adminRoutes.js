const express = require("express");
const adminRouter = express.Router();
const { adminMiddleware } = require("../middlewares/adminMiddleware");

adminRouter.get("/logs", adminMiddleware, getLogs);
adminRouter.get("/stats", adminMiddleware, getStats);
adminRouter.get("/logs/:id", adminMiddleware, getLogById);
adminRouter.get("/settings", adminMiddleware, settings);

module.exports = { adminRouter };
