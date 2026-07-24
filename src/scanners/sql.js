const { Parser } = require("node-sql-parser"); //
const parser = new Parser(); //

const checkSQL = async (prompt) => {
  try {
    const ast = parser.astify(prompt); //
    if (ast) {
      return {
        flagged: true,
        reason: "Unauthorized SQL AST syntax detected.",
      };
    }
  } catch (error) {}

  const tautologyRegex = /\b(\w+)\s*=\s*\1\b/i;
  if (tautologyRegex.test(prompt)) {
    return {
      flagged: true,
      reason: "SQL Tautology heuristic detected (e.g., OR 1=1)",
    };
  }

  return { flagged: false, reason: null };
};

module.exports = { checkSQL };
