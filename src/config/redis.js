const redis = require("redis");

const redisClient = redis.createClient({
  url: process.env.REDIS_URI || "redis://localhost:6379",
});

redisClient.on("error", (err) => console.error("Redis Client Error", err));
redisClient.on("connect", () => console.log("Redis connected successfully"));

redisClient.connect().catch(console.error);

module.exports = redisClient;
