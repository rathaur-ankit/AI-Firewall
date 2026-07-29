const jwt = require("jsonwebtoken");
const { User } = require("../models/user");
require("dotenv").config();

const adminMiddleware = async (req, res, next) => {
  const token =
    req.cookies.token ||
    (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")
      ? req.headers.authorization.split(" ")[1]
      : null);

  if (!token) return res.status(401).json({ error: "Token not found. Please log in." });

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "ai_firewall_secret_key_2026"
    );
    req.user = await User.findById(decoded.id).select("-password");

    if (!req.user || req.user.role !== "admin") {
      return res
        .status(403)
        .json({ error: "Not authorized. You don't have admin privileges." });
    }

    next();
  } catch (error) {
    console.error("JWT Verification Error:", error.message);
    return res.status(401).json({ error: "Not authorized, token failed." });
  }
};

module.exports = { adminMiddleware };

