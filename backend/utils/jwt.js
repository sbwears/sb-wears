// Login tokens (HS256). Uses `jose` because `jsonwebtoken` depends on
// buffer-equal-constant-time, which crashes on load in Node 25+ (SlowBuffer was removed).
//
// `jose` is an ES module. Load it with import(), never require(): some servers
// turn off require() for ES modules, which crashes the whole API at startup.
const { requireEnv } = require("../config/env");

const secretKey = () => new TextEncoder().encode(requireEnv("JWT_SECRET"));

const signToken = async (payload, expiresIn = "7d") => {
  const { SignJWT } = await import("jose");
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(secretKey());
};

// Resolves to the token's payload, or rejects if it is invalid or expired.
const verifyToken = async (token) => {
  const { jwtVerify } = await import("jose");
  const { payload } = await jwtVerify(token, secretKey(), { algorithms: ["HS256"] });
  return payload;
};

module.exports = { signToken, verifyToken };
