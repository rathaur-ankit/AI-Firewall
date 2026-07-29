const { createClient } = require("redis");
require("dotenv").config();

let redisClient;

if (process.env.REDIS_HOST) {
  redisClient = createClient({
    username: "default",
    password: process.env.REDIS_PASS,
    socket: {
      host: process.env.REDIS_HOST,
      port: process.env.REDIS_PORT || 6379,
    },
  });
} else {
  const store = new Map();
  redisClient = {
    connect: async () => {},
    get: async (key) => store.get(key) || null,
    setEx: async (key, ttl, val) => store.set(key, val),
    on: () => {},
  };
}

module.exports = { redisClient };

