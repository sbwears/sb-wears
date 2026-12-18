const { verifyToken } = require("../utils/jwt");

const readBearerToken = (req) => {
  const header = req.headers.authorization || "";
  return header.startsWith("Bearer ") ? header.slice(7) : null;
};

// Any signed-in user or admin.
const protect = async (req, res, next) => {
  const token = readBearerToken(req);
  if (!token) {
    return res.status(401).json({ message: "Not authorized, no token" });
  }

  try {
    req.user = await verifyToken(token);
  } catch (error) {
    return res.status(401).json({ message: "Not authorized, token failed" });
  }
  return next();
};

// Signed-in admins only.
const protectAdmin = (req, res, next) =>
  protect(req, res, () => {
    if (req.user?.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }
    return next();
  });

module.exports = protect;
module.exports.protect = protect;
module.exports.protectAdmin = protectAdmin;
