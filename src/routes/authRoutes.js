const express = require("express");
const authRouter = express();

authRouter.post("/register", register);
authRouter.post("/login", login);
authRouter.post("/logout", logout);

module.exports = { authRouter };
