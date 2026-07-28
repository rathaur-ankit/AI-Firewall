const { pipeline } = require("@xenova/transformers");

let injectionClassifier = null;

const loadModel = async () => {
  if (!injectionClassifier) {
    injectionClassifier = await pipeline(
      "text-classification",
      "ProtectAI/deberta-v3-base-prompt-injection",
      { quantized: false },
    );
  }
  return injectionClassifier;
};

const checkInjection = async (prompt) => {
  try {
    const classifier = await loadModel();
    const results = await classifier(prompt);

    const topResult = results[0];
    const isFlagged = topResult.label === "INJECTION" && topResult.score > 0.85;

    return {
      flagged: isFlagged,
      reason: isFlagged
        ? `Semantic prompt injection detected (${(topResult.score * 100).toFixed(2)}% confidence)`
        : null,
    };
  } catch (error) {
    console.error("Injection Scanner Error:", error);

    return {
      flagged: true,
      reason: "Internal scanner error during injection analysis",
    };
  }
};

module.exports = { checkInjection };
