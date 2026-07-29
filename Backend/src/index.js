const { app } = require("./app");
const { connectDB } = require("./config/db");
const { redisClient } = require("./config/redis");
require("dotenv").config();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    try {
      await redisClient.connect();
    } catch (redisErr) {
      console.warn(
        "Redis connection warning (running with in-memory fallback):",
        redisErr.message
      );
    }
    app.listen(PORT, () => {
      console.log(`Server started on port ${PORT}`);
    });
  } catch (err) {
    console.log("error occured :" + err.message);
  }
};
startServer();

