const express = require("express");
const app = express();
const { adminRouter } = require("./routes/adminRoutes");
const { proxyRouter } = require("./routes/proxyRoutes");
const { authRouter } = require("./routes/authRoutes");

app.use(express.json());

app.use("/proxy", proxyRouter);
app.use("/admin", adminRouter);
app.use("/user", authRouter);

module.exports = { app };
