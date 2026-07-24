// Import your Mongoose model for logging
const AuditLog = require("../models/AuditLog");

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

    // 4. Log the event to MongoDB
    // We log both allowed and blocked requests so the React dashboard has complete traffic data.
    await AuditLog.create({
      prompt: prompt,
      action: isBlocked ? "BLOCKED" : "ALLOWED",
      flags: scanDetails,
      ipAddress: req.ip,
    });

    // 5. Halt the request if malicious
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
