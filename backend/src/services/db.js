// One shared Prisma client for the storage services (settings, subscribers, push devices, one-time codes).
const { PrismaClient } = require("@prisma/client");

const prisma = global.__torbitPrisma || new PrismaClient();
if (process.env.NODE_ENV !== "production") global.__torbitPrisma = prisma;

// "Table/column does not exist": the database update for these tables hasn't been run yet.
const isMissingTable = (err) => !!err && (err.code === "P2021" || err.code === "P2022" || /does not exist/i.test(err.message || ""));

/**
 * Runs a database operation, falling back to the old file/memory storage while the new
 * tables don't exist yet. This lets the code deploy safely before or after `prisma db push`.
 * Other database errors are re-thrown as before.
 */
function createFallbackGate(name) {
  let retryAfter = 0;
  return async function withFallback(dbFn, fallbackFn) {
    if (Date.now() < retryAfter) return fallbackFn();
    try {
      return await dbFn();
    } catch (err) {
      if (!isMissingTable(err)) throw err;
      if (!retryAfter) console.warn(`⚠️ [${name}] database table not found; using the old storage until the database update is run.`);
      retryAfter = Date.now() + 5 * 60 * 1000; // check again in 5 minutes
      return fallbackFn();
    }
  };
}

module.exports = { prisma, isMissingTable, createFallbackGate };
