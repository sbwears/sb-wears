// Google's public keys, kept between requests so they are not fetched every time.
let googleKeys;

// Empty until Google login has been set up (see README).
const googleClientId = () => (process.env.GOOGLE_CLIENT_ID || "").trim();

// Resolves to the Google profile, or rejects unless the token was signed by
// Google, issued for this site and is still valid.
const verifyGoogleToken = async (idToken) => {
  // An ES module: use import(), not require() (see jwt.js).
  const { createRemoteJWKSet, jwtVerify } = await import("jose");
  googleKeys ||= createRemoteJWKSet(
    new URL("https://www.googleapis.com/oauth2/v3/certs")
  );

  const { payload } = await jwtVerify(idToken, googleKeys, {
    algorithms: ["RS256"],
    issuer: ["https://accounts.google.com", "accounts.google.com"],
    audience: googleClientId(),
    requiredClaims: ["sub", "exp"],
  });
  return payload;
};

module.exports = { googleClientId, verifyGoogleToken };
