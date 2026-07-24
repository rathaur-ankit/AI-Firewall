const express = require("express");
const adminRouter = express.Router();

adminRouter.get("/logs", getLogs);
adminRouter.get("/stats", getStats);
adminRouter.get("/logs/:id", getLogById);
adminRouter.get("/settings", settings);

module.exports = { adminRouter };
