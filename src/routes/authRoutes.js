const express = require("express");
const authRouter = express.Router();
const { userMiddleware } = require("../middlewares/userMiddleware");

authRouter.post("/register", register);
authRouter.post("/login", login);
authRouter.post("/logout", logout);

module.exports = { authRouter };
