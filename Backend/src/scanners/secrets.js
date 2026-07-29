const checkSecrets = async (prompt) => {
  const secretSignatures = {
    "AWS Access Key": /\bAKIA[0-9A-Z]{16}\b/,
    "OpenAI API Key": /\bsk-[a-zA-Z0-9]{48}\b/,
    "Stripe API Key": /\b(?:sk_live|rk_live)_[0-9a-zA-Z]{24}\b/,
    "GitHub Token": /\b(?:ghp|gho|ghu|ghs|ghr)_[a-zA-Z0-9]{36}\b/,
    "Slack Token": /\bxox[baprs]-[0-9a-zA-Z]{10,48}\b/,
    "RSA Private Key": /-----BEGIN PRIVATE KEY-----/,
    "JSON Web Token (JWT)":
      /\beyJ[a-zA-Z0-9_-]*\.[a-zA-Z0-9_-]*\.[a-zA-Z0-9_-]*\b/,
  };

  const foundSecrets = [];

  for (const [provider, regex] of Object.entries(secretSignatures)) {
    if (regex.test(prompt)) {
      foundSecrets.push(provider);
    }
  }

  return {
    flagged: foundSecrets.length > 0,
    reason:
      foundSecrets.length > 0
        ? `Exposed secrets detected: ${foundSecrets.join(", ")}`
        : null,
  };
};

module.exports = { checkSecrets };
