const express = require("express");
const app = express();
const { adminRouter } = require("./routes/adminRoutes");
const { proxyRouter } = require("./routes/proxyRoutes");

app.use(express.json());

app.use("/api/proxy", proxyRouter);
app.use("/api/admin", adminRouter);

module.exports = { app };
