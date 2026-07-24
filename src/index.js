const express = require("express");
const app = express();
const { connectDB } = require("./config/db");
require("dotenv").config();

app.listen(process.env.PORT, async () => {
  await connectDB();
  console.log("server started ");
});
