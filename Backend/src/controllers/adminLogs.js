const { auditLogs } = require("../models/auditLogs");
const { settings } = require("../models/systemSettings");

const getLogs = async (req, res) => {
  try {
    // Setup pagination (defaults to page 1, 50 items per page)
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    // Fetch logs sorted by newest first
    const logs = await auditLogs
      .find()
      .populate("user", "firstName emailId role")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await auditLogs.countDocuments();

    res.status(200).json({
      totalLogs: total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      data: logs,
    });
  } catch (error) {
    console.error("Fetch Logs Error:", error);
    res.status(500).json({ error: "Server error while fetching logs." });
  }
};

const getStats = async (req, res) => {
  try {
    // Run database aggregations concurrently for performance
    const [totalRequests, blockedRequests] = await Promise.all([
      auditLogs.countDocuments(),
      auditLogs.countDocuments({ action: "BLOCKED" }),
    ]);

    const allowedRequests = totalRequests - blockedRequests;
    const blockRate =
      totalRequests === 0
        ? "0%"
        : ((blockedRequests / totalRequests) * 100).toFixed(2) + "%";

    res.status(200).json({
      metrics: {
        totalRequests,
        allowedRequests,
        blockedRequests,
        blockRate,
      },
    });
  } catch (error) {
    console.error("Fetch Stats Error:", error);
    res.status(500).json({ error: "Server error while calculating stats." });
  }
};

const getLogById = async (req, res) => {
  try {
    const logId = req.params.id;
    const log = await auditLogs.findById(logId).populate("user", "firstName emailId role");

    if (!log) {
      return res.status(404).json({ error: "Audit log not found." });
    }

    res.status(200).json({ data: log });
  } catch (error) {
    console.error("Fetch Single Log Error:", error);
    if (error.kind === "ObjectId") {
      return res.status(400).json({ error: "Invalid log ID format." });
    }
    res.status(500).json({ error: "Server error while fetching log details." });
  }
};

const systemSettings = async (req, res) => {
  try {
    let config = await settings.findOne({ configId: "global_settings" });

    if (!config) {
      config = await settings.create({ configId: "global_settings" });
    }

    res.status(200).json({ data: config });
  } catch (error) {
    console.error("Fetch Settings Error:", error);
    res
      .status(500)
      .json({ error: "Server error while fetching firewall settings." });
  }
};

module.exports = {
  getLogs,
  getStats,
  getLogById,
  systemSettings,
};

