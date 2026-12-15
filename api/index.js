const app = require("../backend/index");
const connectDB = require("../backend/config/db");

let connectionPromise;

module.exports = async (request, response) => {
  try {
    connectionPromise ||= connectDB();
    await connectionPromise;
    return app(request, response);
  } catch (error) {
    console.error(`Database connection failed: ${error.message}`);
    return response.status(500).json({
      error: "Database connection failed",
    });
  }
};
