// Whether an account has been blocked by an administrator.
// Seekers are blocked with the "__BLOCKED__" marker on their profile, companies with status BLOCKED.
// Results are cached briefly so signed-in requests don't each cost a database lookup.
const { prisma } = require("./db");

const CACHE_MS = 60 * 1000;
const cache = new Map(); // userId -> { blocked, at }

/** Whether a user record (with seekerProfile / companyProfile loaded) is blocked. */
function isUserBlocked(user) {
  if (!user) return false;
  if (user.role === "JOB_SEEKER") return String(user.seekerProfile?.skills || "").includes("__BLOCKED__");
  if (user.role === "RECRUITER") return user.companyProfile?.status === "BLOCKED";
  return false;
}

/** Whether the account with this id is blocked. Never throws: on a lookup error it answers false. */
async function isBlocked(userId) {
  if (!userId) return false;
  const c = cache.get(userId);
  if (c && Date.now() - c.at < CACHE_MS) return c.blocked;
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true, seekerProfile: { select: { skills: true } }, companyProfile: { select: { status: true } } }
    });
    const blocked = isUserBlocked(user);
    cache.set(userId, { blocked, at: Date.now() });
    if (cache.size > 5000) cache.delete(cache.keys().next().value);
    return blocked;
  } catch (err) {
    console.error("Blocked-account check failed (allowing request):", err.message);
    return false;
  }
}

/** Forget the cached answer for a user (call after blocking or unblocking). */
function forget(userId) {
  if (userId) cache.delete(userId);
}

const BLOCKED_MESSAGE = "This account has been blocked by the Torbit team. Please contact support if you think this is a mistake.";

module.exports = { isUserBlocked, isBlocked, forget, BLOCKED_MESSAGE };
