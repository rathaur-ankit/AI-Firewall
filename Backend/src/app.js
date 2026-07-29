const express = require("express");
const app = express();
const cookieParser = require("cookie-parser");
const { adminRouter } = require("./routes/adminRoutes");
const { proxyRouter } = require("./routes/proxyRoutes");
const { authRouter } = require("./routes/authRoutes");

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  } else {
    res.setHeader("Access-Control-Allow-Origin", "*");
  }
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, DELETE, OPTIONS"
  );
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization"
  );
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

app.use(express.json());
app.use(cookieParser());

app.use("/proxy", proxyRouter);
app.use("/admin", adminRouter);
app.use("/user", authRouter);

module.exports = { app };

