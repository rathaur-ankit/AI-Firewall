const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { User } = require("../models/user");
const { validate } = require("../utils/validator");
const { redisClient } = require("../config/redis");
require("dotenv").config();

const JWT_SECRET = process.env.JWT_SECRET || "ai_firewall_secret_key_2026";

const generateToken = (id) => {
  return jwt.sign({ id }, JWT_SECRET, {
    expiresIn: "30d",
  });
};

const setTokenCookie = (res, token) => {
  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
};

const register = async (req, res) => {
  try {
    try {
      validate(req.body);
    } catch (validationError) {
      return res.status(400).json({ error: validationError.message });
    }

    const { firstName, emailId, password, role } = req.body;

    const userExists = await User.findOne({ emailId: emailId.toLowerCase() });
    if (userExists) {
      return res
        .status(409)
        .json({ error: "A user with this email already exists." });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const userRole = role === "admin" ? "admin" : "user";

    const user = await User.create({
      firstName: firstName,
      emailId: emailId.toLowerCase(),
      password: hashedPassword,
      role: userRole,
    });

    const token = generateToken(user._id);
    setTokenCookie(res, token);

    res.status(201).json({
      message: "Registration successful",
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        emailId: user.emailId,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Registration Error:", error);
    res.status(500).json({ error: "Server error during registration." });
  }
};

const login = async (req, res) => {
  try {
    const { emailId, password } = req.body;

    if (!emailId || !password) {
      return res
        .status(400)
        .json({ error: "Email and password are required." });
    }

    const user = await User.findOne({ emailId: emailId.toLowerCase() }).select(
      "+password"
    );

    if (!user) {
      return res.status(401).json({ error: "Invalid credentials." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid credentials." });
    }

    const token = generateToken(user._id);
    setTokenCookie(res, token);

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        emailId: user.emailId,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ error: "Server error during login." });
  }
};

const getMe = async (req, res) => {
  try {
    res.status(200).json({
      user: {
        id: req.user._id,
        firstName: req.user.firstName,
        emailId: req.user.emailId,
        role: req.user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ error: "Server error fetching user profile." });
  }
};

const logout = async (req, res) => {
  try {
    const token =
      req.cookies.token ||
      (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")
        ? req.headers.authorization.split(" ")[1]
        : null);

    if (token) {
      const decoded = jwt.decode(token);
      if (decoded && decoded.exp) {
        const currentTime = Math.floor(Date.now() / 1000);
        const timeToLive = decoded.exp - currentTime;

        if (timeToLive > 0) {
          try {
            await redisClient.setEx(`bl_${token}`, timeToLive, "blacklisted");
          } catch (e) {}
        }
      }
    }

    res.clearCookie("token", {
      httpOnly: true,
      sameSite: "lax",
    });

    res.status(200).json({ message: "Successfully logged out." });
  } catch (error) {
    console.error("Logout Error:", error);
    res.status(500).json({ error: "Server error during logout." });
  }
};

module.exports = { register, login, logout, getMe };

