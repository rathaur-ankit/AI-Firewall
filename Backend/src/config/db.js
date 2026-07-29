const mongoose = require("mongoose");
require("dotenv").config();

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/ai-firewall";
  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 2000,
    });
    console.log("DB connected successfully to " + mongoUri);
  } catch (err) {
    console.warn("Primary MongoDB connection failed (" + err.message + "). Trying in-memory MongoDB fallback...");
    try {
      const { MongoMemoryServer } = require("mongodb-memory-server");
      const mongoServer = await MongoMemoryServer.create();
      const memoryUri = mongoServer.getUri();
      await mongoose.connect(memoryUri);
      console.log("DB connected successfully to in-memory MongoDB");
    } catch (memErr) {
      console.error("DB connection error: " + memErr.message);
    }
  }
};

module.exports = { connectDB };


