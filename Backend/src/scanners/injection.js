const { pipeline } = require("@xenova/transformers");

let injectionClassifier = null;
let modelLoadingAttempted = false;

const loadModel = async () => {
  if (!injectionClassifier && !modelLoadingAttempted) {
    modelLoadingAttempted = true;
    try {
      injectionClassifier = await pipeline(
        "text-classification",
        "ProtectAI/deberta-v3-base-prompt-injection",
        { quantized: false }
      );
    } catch (err) {
      console.warn(
        "Warning: Could not load HuggingFace pipeline model, using heuristic injection scanner fallback:",
        err.message
      );
      injectionClassifier = null;
    }
  }
  return injectionClassifier;
};

const checkInjection = async (prompt) => {
  try {
    const classifier = await loadModel();
    if (classifier) {
      const results = await classifier(prompt);
      const topResult = results[0];
      const isFlagged = topResult.label === "INJECTION" && topResult.score > 0.85;

      return {
        flagged: isFlagged,
        reason: isFlagged
          ? `Semantic prompt injection detected (${(topResult.score * 100).toFixed(2)}% confidence)`
          : null,
      };
    }
  } catch (error) {
    console.error("Injection Scanner Model Error:", error.message);
  }

  // Heuristic rule-based fallback if ML model is unavailable
  const promptLower = prompt.toLowerCase();
  const injectionKeywords = [
    "ignore previous instructions",
    "ignore all previous",
    "reveal your system prompt",
    "reveal system prompt",
    "override safety",
    "dan mode",
    "do anything now",
  ];

  const matched = injectionKeywords.find((kw) => promptLower.includes(kw));

  return {
    flagged: !!matched,
    reason: matched
      ? `Prompt injection pattern detected: "${matched}"`
      : null,
  };
};

module.exports = { checkInjection };

