const express = require("express");
const authRouter = express.Router();
const { userMiddleware } = require("../middlewares/userMiddleware");
const { authLimiter } = require("../utils/rateLimiter");
const { register, login, logout } = require("../controllers/userAutheticate");

authRouter.post("/register", authLimiter, register);
authRouter.post("/login", authLimiter, login);
authRouter.post("/logout", logout);

module.exports = { authRouter };
