const jwt = require("jsonwebtoken");
const { User } = require("../models/user");
const { redisClient } = require("../config/redis");
require("dotenv").config();

const userMiddleware = async (req, res, next) => {
  const { token } = req.cookies;
  if (!token) return res.status(401).send("token not found ");
  try {
    const isBlacklisted = await redisClient.get(`bl_{token}`);
    if (isBlacklisted)
      return res
        .status(401)
        .json({ error: "Token has been invalidated (logged out) " });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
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
