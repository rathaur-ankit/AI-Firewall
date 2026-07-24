const express = require("express");
const proxyRouter = express.Router();

proxyRouter.post("/chat", chat);

module.exports = { proxyRouter };
