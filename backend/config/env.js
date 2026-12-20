const path = require("path");

require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

// Read a required environment variable, failing loudly at startup when it is
// missing instead of falling back to a hardcoded secret.
const requireEnv = (name) => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};

module.exports = { requireEnv };
