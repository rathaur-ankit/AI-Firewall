const mongoose = require("mongoose");
require("dotenv").config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("DB connect successfully");
  } catch (err) {
    console.log("error occured :" + err.message);
  }
};

module.exports = { connectDB };
