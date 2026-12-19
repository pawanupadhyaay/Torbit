// Name changes requested by approved companies (P1-09). The new name only goes live once an
// admin approves it, so an approved company can't rename itself to pose as another business.
// Stored in AppSetting as "renameRequest:<companyId>". Until that table exists, renames are
// applied directly as before (no hold).
const { prisma, createFallbackGate } = require("./db");

const withFallback = createFallbackGate("Company rename requests");
const PREFIX = "renameRequest:";
const NO_TABLE = Symbol("no-table");

/** Same name ignoring case and extra spaces. */
function sameName(a, b) {
  const norm = (s) => String(s || "").trim().replace(/\s+/g, " ").toLowerCase();
  return norm(a) === norm(b);
}

/** Saves a request. Returns false if requests can't be stored yet (then rename directly). */
async function request(company, newName, userId) {
  const value = { companyId: company.id, from: company.companyName, to: newName, userId, requestedAt: new Date().toISOString() };
  const res = await withFallback(
    () => prisma.appSetting.upsert({ where: { key: PREFIX + company.id }, update: { value }, create: { key: PREFIX + company.id, value } }),
    async () => NO_TABLE
  );
  return res !== NO_TABLE;
}

async function get(companyId) {
  return withFallback(async () => {
    const row = await prisma.appSetting.findUnique({ where: { key: PREFIX + companyId } });
    return row ? row.value : null;
  }, async () => null);
}

async function list() {
  return withFallback(async () => {
    const rows = await prisma.appSetting.findMany({ where: { key: { startsWith: PREFIX } } });
    return rows.map((r) => r.value).sort((a, b) => String(a.requestedAt).localeCompare(String(b.requestedAt)));
  }, async () => []);
}

async function remove(companyId) {
  await withFallback(() => prisma.appSetting.deleteMany({ where: { key: PREFIX + companyId } }), async () => null);
}

module.exports = { sameName, request, get, list, remove };
