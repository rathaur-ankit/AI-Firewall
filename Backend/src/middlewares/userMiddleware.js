const jwt = require("jsonwebtoken");
const { User } = require("../models/user");
const { redisClient } = require("../config/redis");
require("dotenv").config();

const userMiddleware = async (req, res, next) => {
  const token =
    req.cookies.token ||
    (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")
      ? req.headers.authorization.split(" ")[1]
      : null);

  if (!token) return res.status(401).json({ error: "Token not found. Please log in." });

  try {
    try {
      const isBlacklisted = await redisClient.get(`bl_${token}`);
      if (isBlacklisted)
        return res
          .status(401)
          .json({ error: "Token has been invalidated (logged out)." });
    } catch (e) {
      // Ignore redis lookup failure if redis is offline
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "ai_firewall_secret_key_2026"
    );
    req.user = await User.findById(decoded.id).select("-password");
    if (!req.user) {
      return res
        .status(401)
        .json({ error: "Not authorized, user no longer exists." });
    }

    next();
  } catch (error) {
    return res.status(401).json({ error: "Not authorized, token failed." });
  }
};

module.exports = { userMiddleware };

