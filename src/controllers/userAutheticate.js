const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User } = require("../models/user");
const { validate } = require("../utils/validator");
const { redisClient } = require("../config/redis");
require("dotenv").config();

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "30d",
  });
};

const setTokenCookie = (res, token) => {
  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "strict",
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

    const { firstName, emailId, password } = req.body;

    const userExists = await User.findOne({ emailId: emailId.toLowerCase() });
    if (userExists) {
      return res
        .status(409)
        .json({ error: "A user with this email already exists." });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      firstName: firstName,
      emailId: emailId.toLowerCase(),
      password: hashedPassword,
    });

    const token = generateToken(user._id);
    setTokenCookie(res, token);

    res.status(201).json({
      message: "Registration successful",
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
      "+password",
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
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ error: "Server error during login." });
  }
};

const logout = async (req, res) => {
  try {
    const token = req.cookies.token;
    if (!token) {
      return res.status(400).json({ error: "No active session found." });
    }
    const decoded = jwt.decode(token);

    if (decoded && decoded.exp) {
      const currentTime = Math.floor(Date.now() / 1000);
      const timeToLive = decoded.exp - currentTime;

      if (timeToLive > 0) {
        await redisClient.setEx(`bl_${token}`, timeToLive, "blacklisted");
      }
    }

    res.clearCookie("token", {
      httpOnly: true,
      sameSite: "strict",
    });

    res.status(200).json({ message: "Successfully logged out." });
  } catch (error) {
    console.error("Logout Error:", error);
    res.status(500).json({ error: "Server error during logout." });
  }
};

module.exports = { register, login, logout };
