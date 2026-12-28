// Problems with the request itself (bad JSON, file too large) are explained.
// Anything else is logged here and never described to the caller.
const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  const status = err.name === "MulterError" ? 400 : err.status || err.statusCode || 500;
  const isClientError = status >= 400 && status < 500;
  if (!isClientError) console.error("Unhandled error:", err);

  const message = isClientError ? err.message : "Something went wrong";
  return res.status(isClientError ? status : 500).json({ message, error: message });
};

module.exports = { errorHandler };
