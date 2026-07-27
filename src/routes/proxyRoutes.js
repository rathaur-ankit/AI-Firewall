const express = require("express");
const proxyRouter = express.Router();
const { userMiddleware } = require("../middlewares/userMiddleware");
const { firewallMiddleware } = require("../middlewares/firewallMiddleware");

proxyRouter.post("/chat", userMiddleware, firewallMiddleware, chat);

module.exports = { proxyRouter };
