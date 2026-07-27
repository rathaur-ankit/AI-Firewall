const express = require("express");
const proxyRouter = express.Router();
const { userMiddleware } = require("../middlewares/userMiddleware");
const { firewallMiddleware } = require("../middlewares/firewallMiddleware");
const { apiLimiter } = require("../utils/rateLimiter");

proxyRouter.post("/chat", userMiddleware, firewallMiddleware, apiLimiter, chat);

module.exports = { proxyRouter };
