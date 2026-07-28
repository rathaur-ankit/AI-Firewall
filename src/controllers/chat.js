const axios = require("axios");
require("dotenv").config();

const chat = async (req, res) => {
  try {
    const prompt =
      req.body.prompt ||
      (req.body.messages &&
        req.body.messages[req.body.messages.length - 1].content);

    if (!prompt) {
      return res.status(400).json({ error: "A valid prompt is required." });
    }

    const geminiPayload = {
      contents: [
        {
          parts: [{ text: prompt }],
        },
      ],
    };

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API}`;

    const response = await axios.post(geminiUrl, geminiPayload, {
      headers: {
        "Content-Type": "application/json",
      },
      timeout: 15000,
    });

    const responseText = response.data.candidates[0].content.parts[0].text;

    res.status(200).json({
      success: true,
      response: responseText,
    });
  } catch (error) {
    console.error("Gemini API Error:", error.response?.data || error.message);

    if (error.response) {
      const status = error.response.status;
      if (status === 429) {
        return res.status(429).json({
          error: "Gemini API rate limit exceeded. Please try again later.",
        });
      }
      if (
        status === 400 &&
        error.response.data.error?.message?.includes("API key")
      ) {
        return res.status(500).json({
          error: "AI Firewall configuration error: Invalid Gemini API Key.",
        });
      }
    }

    res.status(500).json({
      error: "An error occurred while communicating with the Gemini model.",
    });
  }
};

module.exports = { chat };
