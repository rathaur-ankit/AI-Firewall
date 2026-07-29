const { auditLogs } = require("../models/auditLogs");

const { checkInjection } = require("../scanners/injection");
const { checkPII } = require("../scanners/pii");
const { checkSecrets } = require("../scanners/secrets");
const { checkSQL } = require("../scanners/sql");

const firewallMiddleware = async (req, res, next) => {
  try {
    const prompt = req.body.prompt;
    if (!prompt) {
      return res
        .status(400)
        .json({ error: "No prompt provided in the request payload." });
    }
    // 2. Run all scanners concurrently
    const [injectionResult, piiResult, secretsResult, sqlResult] =
      await Promise.all([
        checkInjection(prompt),
        checkPII(prompt),
        checkSecrets(prompt),
        checkSQL(prompt),
      ]);

    const isBlocked =
      injectionResult.flagged ||
      piiResult.flagged ||
      secretsResult.flagged ||
      sqlResult.flagged;

    const scanDetails = {
      injection: injectionResult,
      pii: piiResult,
      secrets: secretsResult,
      sql: sqlResult,
    };

    await auditLogs.create({
      prompt: prompt,
      action: isBlocked ? "BLOCKED" : "ALLOWED",
      flags: scanDetails,
      ipAddress: req.ip,
      user: req.user ? req.user._id : null,
    });

    if (isBlocked) {
      return res.status(403).json({
        error:
          "Request blocked by AI Firewall due to security policy violations.",
        details: scanDetails,
      });
    }
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { firewallMiddleware };
