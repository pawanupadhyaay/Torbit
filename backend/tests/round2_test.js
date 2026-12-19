// Round 2 durable storage tests. Usage: node round2_test.js <backend dir> <db|missing> <port>
const path = require("path");
const backend = path.resolve(process.argv[2]);
const MODE = process.argv[3] || "db";
process.env.NODE_ENV = "test"; process.env.JWT_SECRET = "test-secret"; process.env.PORT = process.argv[4] || "5071";
for (const k of ["R2_ACCOUNT_ID", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "VAPID_PUBLIC_KEY", "VAPID_PRIVATE_KEY"]) delete process.env[k];
const req = (m) => require(require.resolve(m, { paths: [backend] }));
const bcrypt = req("bcryptjs"); const jwt = req("jsonwebtoken");

// Old file data present before the switch (to check it gets copied into the database).
const fs = require("fs");
const dataDir = path.join(backend, "data");
fs.writeFileSync(path.join(dataDir, "jobAlertSubscribers.json"), JSON.stringify([{ id: "old1", email: "old@x.com", name: "Old", isActive: true, source: "common_dashboard", subscribedAt: "2026-10-01T00:00:00.000Z" }]));

const missing = () => { const e = new Error('The table `public.X` does not exist in the current database.'); e.code = "P2021"; throw e; };
const tables = { appSetting: new Map(), jobAlertSubscriber: new Map(), pushSubscription: new Map(), otpCode: new Map() };
const newModel = (name, keyField) => {
  const T = tables[name];
  if (MODE === "missing") return new Proxy({}, { get: () => async () => missing() });
  return {
    findUnique: async ({ where }) => (T.get(where[keyField]) ? { ...T.get(where[keyField]) } : null),
    findMany: async ({ where } = {}) => [...T.values()].filter((r) => !where || Object.entries(where).every(([k, v]) => r[k] === v)).map((r) => ({ ...r })),
    create: async ({ data }) => { if (T.has(data[keyField])) { const e = new Error("unique"); e.code = "P2002"; throw e; } const r = { id: "id" + T.size, createdAt: new Date(), updatedAt: new Date(), subscribedAt: new Date(), isActive: true, name: "", source: "common_dashboard", attempts: 0, verified: false, ...data }; T.set(data[keyField], r); return { ...r }; },
    createMany: async ({ data }) => { let c = 0; for (const d of data) if (!T.has(d[keyField])) { T.set(d[keyField], { id: "id" + T.size, ...d }); c++; } return { count: c }; },
    update: async ({ where, data }) => { const r = T.get(where[keyField]); Object.assign(r, data); return { ...r }; },
    updateMany: async ({ where, data }) => { const r = T.get(where[keyField]); if (!r) return { count: 0 }; for (const [k, v] of Object.entries(data)) r[k] = v && typeof v === "object" && "increment" in v ? (r[k] || 0) + v.increment : v; return { count: 1 }; },
    upsert: async ({ where, update, create }) => { const r = T.get(where[keyField]); if (r) { Object.assign(r, update); return { ...r }; } const n = { createdAt: new Date(), updatedAt: new Date(), attempts: 0, verified: false, ...create }; T.set(create[keyField], n); return { ...n }; },
    deleteMany: async ({ where }) => { const keys = where[keyField]?.in || [where[keyField]]; let c = 0; for (const k of keys) if (T.delete(k)) c++; return { count: c }; },
    count: async () => T.size,
  };
};
const users = { "seek@x.com": { id: "u1", email: "seek@x.com", role: "JOB_SEEKER", passwordHash: bcrypt.hashSync("old-pass", 4), seekerProfile: { fullName: "S" }, companyProfile: null },
  "admin@x.com": { id: "a1", email: "admin@x.com", role: "ADMIN", adminRole: null, passwordHash: "x", seekerProfile: null, companyProfile: null } };
class P {
  constructor() {
    this.appSetting = newModel("appSetting", "key");
    this.jobAlertSubscriber = newModel("jobAlertSubscriber", "email");
    this.pushSubscription = newModel("pushSubscription", "endpoint");
    this.otpCode = newModel("otpCode", "email");
    this.user = {
      findUnique: async ({ where }) => Object.values(users).find((u) => u.email === where.email || u.id === where.id) || null,
      findFirst: async () => null,
      findMany: async () => [],
      update: async ({ where, data }) => { const u = Object.values(users).find((x) => x.email === where.email || x.id === where.id); Object.assign(u, data); return { ...u, seekerProfile: u.seekerProfile, companyProfile: null }; },
    };
    for (const m of ["job", "category", "seekerProfile", "companyProfile", "application", "adminAuditLog", "jobAlert"]) this[m] = new Proxy({}, { get: (t, k) => async () => (k === "findMany" || k === "groupBy" ? [] : k === "count" ? 0 : null) });
    this.$connect = async () => {}; this.$queryRaw = async () => 1;
  }
}
const pp = require.resolve("@prisma/client", { paths: [backend] });
require.cache[pp] = { id: pp, filename: pp, loaded: true, exports: { PrismaClient: P } };
const sentCodes = {};
const ep = path.join(backend, "src/services/emailService.js");
require.cache[ep] = { id: ep, filename: ep, loaded: true, exports: new Proxy({}, { get: (t, name) => async (to, code) => { if (/Otp/.test(String(name))) sentCodes[to] = code; return {}; } }) };
require(path.join(backend, "src/server.js"));

let pass = 0, fail = 0;
setTimeout(async () => {
  const base = `http://127.0.0.1:${process.env.PORT}`;
  const call = async (m, p, body, token) => { const r = await fetch(base + p, { method: m, headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined }); let j = null; try { j = await r.json(); } catch {} return { status: r.status, json: j }; };
  const t = (name, ok, extra = "") => { ok ? pass++ : fail++; console.log(`${ok ? "PASS" : "FAIL"}  [${MODE}] ${name}${ok ? "" : " " + extra}`); };
  const admin = jwt.sign({ id: "a1", role: "ADMIN", email: "admin@x.com" }, "test-secret");
  const rec = jwt.sign({ id: "r1", role: "RECRUITER", email: "r@x.com" }, "test-secret");

  // sign-up code
  let r = await call("POST", "/api/auth/send-otp", { email: "new@x.com", fullName: "N" });
  t("send sign-up code", r.status === 200 && /^\d{6}$/.test(sentCodes["new@x.com"] || ""), JSON.stringify(r.json));
  if (MODE === "db") t("code stored hashed (not the plain code)", tables.otpCode.get("new@x.com")?.codeHash && tables.otpCode.get("new@x.com").codeHash !== sentCodes["new@x.com"] && !JSON.stringify(tables.otpCode.get("new@x.com")).includes(sentCodes["new@x.com"]));
  r = await call("POST", "/api/auth/send-otp", { email: "new@x.com" });
  t("second request within 15s is refused", r.status === 429);
  r = await call("POST", "/api/auth/verify-otp", { email: "new@x.com", otp: "000000" === sentCodes["new@x.com"] ? "111111" : "000000" });
  t("wrong code refused", r.status === 400);
  if (MODE === "db") t("failed attempt counted", tables.otpCode.get("new@x.com").attempts === 1);
  r = await call("POST", "/api/auth/verify-otp", { email: "new@x.com", otp: sentCodes["new@x.com"] });
  t("right code verifies", r.status === 200 && r.json.success, JSON.stringify(r.json));
  if (MODE === "db") t("marked verified", tables.otpCode.get("new@x.com").verified === true);
  // password reset
  r = await call("POST", "/api/auth/forgot-password-otp", { email: "seek@x.com" });
  t("send reset code", r.status === 200 && sentCodes["seek@x.com"], JSON.stringify(r.json));
  r = await call("POST", "/api/auth/reset-password", { email: "seek@x.com", otp: sentCodes["seek@x.com"], newPassword: "new-pass-1" });
  t("reset with code works", r.status === 200 && r.json.token, JSON.stringify(r.json));
  r = await call("POST", "/api/auth/reset-password", { email: "seek@x.com", otp: sentCodes["seek@x.com"], newPassword: "again-1" });
  t("same code can't be reused", r.status === 400);

  // settings
  r = await call("PUT", "/api/admin/settings", { showClosedJobsOnPortal: true, featuredContent: "Hello" }, admin);
  t("admin saves settings", r.status === 200 && r.json.settings.featuredContent === "Hello", JSON.stringify(r.json).slice(0, 120));
  if (MODE === "db") t("settings stored in database", tables.appSetting.get("platform")?.value?.featuredContent === "Hello");
  if (MODE === "db") {
    tables.appSetting.get("platform").value = { ...tables.appSetting.get("platform").value, featuredContent: "Changed elsewhere" };
    await require(path.join(backend, "src/services/settingsService.js")).refresh(true);
  }
  r = await call("GET", "/api/settings/public");
  t("public settings reflect the saved value", r.status === 200 && r.json.settings.featuredContent === (MODE === "db" ? "Changed elsewhere" : "Hello"), JSON.stringify(r.json.settings).slice(0, 120));

  // job alert subscribers
  r = await call("POST", "/api/alerts/subscribe", { email: "Fan@X.com", name: "Fan" });
  t("subscribe", r.status === 200 && r.json.isNew === true, JSON.stringify(r.json));
  r = await call("POST", "/api/alerts/subscribe", { email: "fan@x.com" });
  t("already subscribed", r.status === 200 && r.json.isNew === false);
  r = await call("POST", "/api/alerts/unsubscribe", { email: "fan@x.com" });
  t("unsubscribe", r.status === 200 && r.json.success === true);
  r = await call("POST", "/api/jobs/subscribe-alerts", { email: "fan@x.com" });
  t("re-subscribe reactivates", r.status === 200 && /reactivated/i.test(r.json.message), JSON.stringify(r.json));
  if (MODE === "db") t("old file subscriber copied into database", tables.jobAlertSubscriber.has("old@x.com") && tables.jobAlertSubscriber.has("fan@x.com"));

  // push
  r = await call("GET", "/api/notifications/vapid-public-key");
  t("push public key available", r.status === 200 && typeof r.json.publicKey === "string" && r.json.publicKey.length > 40, JSON.stringify(r.json));
  if (MODE === "db") t("push keys shared via database", tables.appSetting.get("vapid")?.value?.publicKey === r.json.publicKey);
  r = await call("POST", "/api/notifications/subscribe", { subscription: { endpoint: "https://push.example/abc", keys: { p256dh: "x", auth: "y" } } }, admin);
  t("admin device registers", r.status === 200 && r.json.totalDevices >= 1, JSON.stringify(r.json));
  if (MODE === "db") t("device stored in database", tables.pushSubscription.get("https://push.example/abc")?.userId === "a1");
  r = await call("POST", "/api/notifications/unsubscribe", { endpoint: "https://push.example/abc" });
  t("device unsubscribes", r.status === 200);
  if (MODE === "db") t("device removed from database", !tables.pushSubscription.has("https://push.example/abc"));

  // recruiter settings
  r = await call("PUT", "/api/auth/recruiter-settings", { instantAlerts: false, dailyDigest: true, jobStatusAlerts: true, autoAcknowledge: false }, rec);
  t("recruiter saves preferences", r.status === 200 && r.json.settings?.instantAlerts === false, JSON.stringify(r.json));
  r = await call("GET", "/api/auth/recruiter-settings", null, rec);
  t("recruiter preferences read back", r.status === 200 && r.json.settings.instantAlerts === false && r.json.settings.autoAcknowledge === false, JSON.stringify(r.json));
  if (MODE === "db") t("recruiter preferences in database", tables.appSetting.get("recruiter:r1")?.value?.instantAlerts === false);

  console.log(`\n[${MODE}] ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}, 1500);
