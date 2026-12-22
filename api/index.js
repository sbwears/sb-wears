/*

// The API cannot start without these. Only their names are ever reported.
const REQUIRED_SETTINGS = [
  "SUPABASE_URL",
  "SUPABASE_SERVICE_ROLE_KEY",
  "JWT_SECRET",
  "PHONEPE_CLIENT_ID",
  "PHONEPE_CLIENT_SECRET",
];

let startup;

// The backend is loaded here, not at the top of the file, so that a startup
// failure is answered and logged instead of crashing the function.
const start = async () => {
  const app = require("../backend/index");
  const missing = REQUIRED_SETTINGS.filter((name) => !process.env[name]);
  if (missing.length) throw new Error(`Missing settings: ${missing.join(", ")}`);
  await require("../backend/config/db")();
  return app;
};

module.exports = async (request, response) => {
  let app;
  try {
    startup ||= start();
    app = await startup;
  } catch (error) {
    startup = undefined; // try again on the next request
    console.error("API failed to start:", error);
    return response.status(500).json({
      error: "API failed to start",
      missingSettings: REQUIRED_SETTINGS.filter((name) => !process.env[name]),
      code: error.code || error.name || "DATABASE_CONNECTION_FAILED",
    });
  }
  return app(request, response);
};

*/

// Only settings required for the application itself.
const REQUIRED_SETTINGS = [
  "SUPABASE_URL",
  "SUPABASE_SERVICE_ROLE_KEY",
  "JWT_SECRET",
];

let startup;

const start = async () => {
  const missing = REQUIRED_SETTINGS.filter(
    (name) => !process.env[name]
  );

  if (missing.length) {
    const error = new Error(
      `Missing settings: ${missing.join(", ")}`
    );
    error.missingSettings = missing;
    throw error;
  }

  // Load backend only after checking core configuration.
  const app = require("../backend/index");

  await require("../backend/config/db")();

  return app;
};

module.exports = async (request, response) => {
  let app;

  try {
    startup ||= start();
    app = await startup;
  } catch (error) {
    startup = undefined;

    console.error("API failed to start:", error);

    return response.status(500).json({
      error: "API failed to start",
      missingSettings:
        error.missingSettings ||
        REQUIRED_SETTINGS.filter(
          (name) => !process.env[name]
        ),
      code: error.code || error.name || "DATABASE_CONNECTION_FAILED",
    });
  }

  return app(request, response);
};
