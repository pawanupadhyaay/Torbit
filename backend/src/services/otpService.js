// One-time email codes (sign-up verification and password reset).
// Stored in the database (OtpCode) so every server copy sees the same code; only a hash of
// the code is kept. Falls back to memory until the database update is run.
const crypto = require("crypto");
const { prisma, createFallbackGate } = require("./db");

const withFallback = createFallbackGate("One-time codes");
const memory = new Map();
const hash = (code) => crypto.createHash("sha256").update(String(code).trim()).digest("hex");

/** A new 6-digit code from a cryptographically secure generator. */
function generateCode() {
  return String(crypto.randomInt(100000, 1000000));
}

/** Current record for an email: { codeHash, expiresAt (ms), createdAt (ms), attempts, verified } or null. */
async function get(email) {
  return withFallback(async () => {
    const r = await prisma.otpCode.findUnique({ where: { email } });
    return r ? { codeHash: r.codeHash, expiresAt: r.expiresAt.getTime(), createdAt: r.createdAt.getTime(), attempts: r.attempts, verified: r.verified } : null;
  }, async () => memory.get(email) || null);
}

/** Stores a new code for an email (replacing any previous one). */
async function set(email, code, ttlMs) {
  const record = { codeHash: hash(code), expiresAt: Date.now() + ttlMs, createdAt: Date.now(), attempts: 0, verified: false };
  await withFallback(() => prisma.otpCode.upsert({
    where: { email },
    update: { codeHash: record.codeHash, expiresAt: new Date(record.expiresAt), createdAt: new Date(record.createdAt), attempts: 0, verified: false },
    create: { email, codeHash: record.codeHash, expiresAt: new Date(record.expiresAt), createdAt: new Date(record.createdAt) }
  }), async () => memory.set(email, record));
  return record;
}

async function remove(email) {
  await withFallback(() => prisma.otpCode.deleteMany({ where: { email } }), async () => memory.delete(email));
}

async function recordFailedAttempt(email) {
  await withFallback(() => prisma.otpCode.updateMany({ where: { email }, data: { attempts: { increment: 1 } } }), async () => {
    const r = memory.get(email);
    if (r) r.attempts += 1;
  });
}

async function markVerified(email) {
  await withFallback(() => prisma.otpCode.updateMany({ where: { email }, data: { verified: true } }), async () => {
    const r = memory.get(email);
    if (r) r.verified = true;
  });
}

/** Whether the entered code matches the stored one (constant-time comparison). */
function matches(record, code) {
  if (!record || !record.codeHash || code === undefined || code === null) return false;
  const a = Buffer.from(record.codeHash, "hex");
  const b = Buffer.from(hash(code), "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

module.exports = { generateCode, get, set, remove, recordFailedAttempt, markVerified, matches };
