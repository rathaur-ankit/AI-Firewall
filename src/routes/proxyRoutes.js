const express = require("express");
const proxyRouter = express.Router();
const { userMiddleware } = require("../middlewares/userMiddleware");
const { firewallMiddleware } = require("../middlewares/firewallMiddleware");
const { apiLimiter } = require("../utils/rateLimiter");
const { chat } = require("../controllers/chat");

proxyRouter.post("/chat", apiLimiter, userMiddleware, firewallMiddleware, chat);

module.exports = { proxyRouter };
