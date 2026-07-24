const jwt = require("jsonwebtoken");
const { User } = require("../models/user");
require("dotenv").config();

const userMiddleware = async (req, res, next) => {
  const { token } = req.cookies;
  if (!token) return res.status(401).send("token not found ");
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select("-password");

    if (!req.user) {
      return res
        .status(401)
        .json({ error: "Not authorized, user no longer exists." });
    }

    next();
  } catch (error) {
    console.error("JWT Verification Error:", error.message);
    return res.status(401).json({ error: "Not authorized, token failed." });
  }
};

module.exports = { userMiddleware };
