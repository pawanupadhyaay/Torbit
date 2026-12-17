// Single source for the JWT signing secret.
// In production JWT_SECRET must come from the environment; there is no fallback.
const JWT_SECRET = process.env.JWT_SECRET
  || (process.env.NODE_ENV === "production" ? null : "dev-only-insecure-jwt-secret");

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not set. Configure it in the server environment.");
}

module.exports = { JWT_SECRET };
