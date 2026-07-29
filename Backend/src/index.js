const { app } = require("./app");
const { connectDB } = require("./config/db");
const { redisClient } = require("./config/redis");
require("dotenv").config();

const startServer = async () => {
  try {
    await Promise.all([connectDB(), redisClient.connect()]);
    app.listen(process.env.PORT, () => {
      console.log("Server started ");
    });
  } catch (err) {
    console.log("error occured :" + err.message);
  }
};
startServer();
