const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../config/jwt");
const accountStatus = require("../services/accountStatus");

async function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Access denied. Authentication token required." });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return res.status(403).json({ error: "Invalid or expired token." });
  }

  // A blocked seeker or company loses access straight away, even with a login that is still valid.
  if ((decoded.role === "JOB_SEEKER" || decoded.role === "RECRUITER") && await accountStatus.isBlocked(decoded.id)) {
    return res.status(403).json({ error: accountStatus.BLOCKED_MESSAGE, blocked: true });
  }

  req.user = decoded;
  next();
}

function requireRole(roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Forbidden. Insufficient role permissions." });
    }
    next();
  };
}

// Decodes the token if one is present; never rejects the request.
function optionalAuth(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (token) {
    try {
      req.user = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      req.user = null;
    }
  }
  next();
}

module.exports = { authenticateToken, requireRole, optionalAuth };