// Round 2b tests: sign-up needs a verified code, attempt limits, real blocking.
// Usage: node round2b_test.js <backend dir> [port]
const path = require("path");
const backend = path.resolve(process.argv[2]);
process.env.NODE_ENV = "test"; process.env.JWT_SECRET = "test-secret"; process.env.PORT = process.argv[3] || "5081";
for (const k of ["R2_ACCOUNT_ID", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY"]) delete process.env[k];
const req = (m) => require(require.resolve(m, { paths: [backend] }));
const bcrypt = req("bcryptjs"); const jwt = req("jsonwebtoken");

const otp = new Map();
const users = [
  { id: "s1", email: "seek@x.com", role: "JOB_SEEKER", passwordHash: bcrypt.hashSync("seek-pass", 4), seekerProfile: { id: "sp1", userId: "s1", fullName: "Seeker", phone: "9811000001", skills: "sales" }, companyProfile: null },
  { id: "r1", email: "rec@x.com", role: "RECRUITER", passwordHash: bcrypt.hashSync("rec-pass", 4), seekerProfile: null, companyProfile: { id: "c1", userId: "r1", companyName: "Acme", status: "APPROVED", workEmail: "rec@x.com", phone: "9811000002" } },
  { id: "a1", email: "admin@x.com", role: "ADMIN", adminRole: null, passwordHash: "x", seekerProfile: null, companyProfile: null },
];
const jobs = [
  { id: "j1", companyId: "c1", title: "Sales", status: "ACTIVE", department: "Sales", company: users[1].companyProfile },
];
let lastJobWhere = null, lastGroupWhere = null;
const byId = (id) => users.find((u) => u.id === id);
const prof = (u, sel) => {
  if (!u) return null;
  if (!sel) return u;
  const o = { role: u.role, adminRole: u.adminRole };
  if (sel.seekerProfile) o.seekerProfile = u.seekerProfile ? { skills: u.seekerProfile.skills } : null;
  if (sel.companyProfile) o.companyProfile = u.companyProfile ? { status: u.companyProfile.status } : null;
  return o;
};
class P {
  constructor() {
    this.otpCode = {
      findUnique: async ({ where }) => (otp.get(where.email) ? { ...otp.get(where.email) } : null),
      upsert: async ({ where, update, create }) => { const r = otp.get(where.email); if (r) Object.assign(r, update); else otp.set(where.email, { attempts: 0, verified: false, ...create }); return {}; },
      updateMany: async ({ where, data }) => { const r = otp.get(where.email); if (!r) return { count: 0 }; for (const [k, v] of Object.entries(data)) r[k] = v && typeof v === "object" && "increment" in v ? r[k] + v.increment : v; return { count: 1 }; },
      deleteMany: async ({ where }) => ({ count: otp.delete(where.email) ? 1 : 0 }),
    };
    this.user = {
      findUnique: async ({ where, select }) => prof(users.find((u) => (where.id && u.id === where.id) || (where.email && u.email === where.email)), select),
      findFirst: async () => null,
      findMany: async () => users.filter((u) => u.passwordHash !== "x"),
      create: async ({ data }) => { const u = { id: "n" + users.length, email: data.email, role: data.role, passwordHash: data.passwordHash, seekerProfile: { id: "spn", userId: "n" + users.length, ...data.seekerProfile.create }, companyProfile: null }; users.push(u); return u; },
      update: async ({ where, data }) => { const u = users.find((x) => x.id === where.id || x.email === where.email); Object.assign(u, data); return u; },
    };
    this.seekerProfile = {
      findFirst: async () => null,
      findUnique: async ({ where }) => users.map((u) => u.seekerProfile).find((p) => p && p.id === where.id) || null,
      update: async ({ where, data }) => { const p = users.map((u) => u.seekerProfile).find((x) => x && x.id === where.id); Object.assign(p, data); return p; },
    };
    this.companyProfile = {
      findFirst: async ({ where }) => users.map((u) => u.companyProfile).find((c) => c && c.id === where.id && c.userId === where.userId) || null,
      findUnique: async ({ where }) => users.map((u) => u.companyProfile).find((c) => c && (c.id === where.id || c.userId === where.userId)) || null,
      update: async ({ where, data }) => { const c = users.map((u) => u.companyProfile).find((x) => x && x.id === where.id); Object.assign(c, data); return c; },
      count: async () => 0,
    };
    this.job = {
      findMany: async ({ where }) => { lastJobWhere = where; return jobs.filter((j) => j.company.status !== "BLOCKED").map((j) => ({ ...j, _count: { applications: 0 } })); },
      findUnique: async ({ where }) => { const j = jobs.find((x) => x.id === where.id); return j ? { ...j, _count: { applications: 0 } } : null; },
      groupBy: async ({ where }) => { lastGroupWhere = where; return []; },
      count: async () => 0,
    };
    this.adminAuditLog = { create: async () => ({}) };
    for (const m of ["category", "application", "jobAlert", "appSetting", "jobAlertSubscriber", "pushSubscription"]) this[m] = new Proxy({}, { get: (t, k) => async () => (k === "findMany" || k === "groupBy" ? [] : k === "count" ? 0 : null) });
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
  let ipN = 1;
  const call = async (m, p, body, token, ip) => { const r = await fetch(base + p, { method: m, headers: { "Content-Type": "application/json", "x-forwarded-for": ip || `10.0.0.${ipN}`, ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined }); let j = null; try { j = await r.json(); } catch {} return { status: r.status, json: j, headers: r.headers }; };
  const t = (name, ok, extra = "") => { ok ? pass++ : fail++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : "  -> " + extra}`); };
  const admin = jwt.sign({ id: "a1", role: "ADMIN", email: "admin@x.com" }, "test-secret");
  const seekTok = jwt.sign({ id: "s1", role: "JOB_SEEKER", email: "seek@x.com" }, "test-secret");
  const recTok = jwt.sign({ id: "r1", role: "RECRUITER", email: "rec@x.com" }, "test-secret");
  const signup = (email, extra = {}) => ({ fullName: "New Person", email, phone: "9811000099", password: "secret-1", ...extra });

  // ---- P1-05: sign-up needs a verified code ----
  let r = await call("POST", "/api/auth/register-seeker", signup("a@x.com"));
  t("sign-up without any code is refused", r.status === 400 && /verify/i.test(r.json.error), JSON.stringify(r.json));
  await call("POST", "/api/auth/send-otp", { email: "b@x.com" });
  r = await call("POST", "/api/auth/register-seeker", signup("b@x.com"));
  t("sign-up with a sent but unverified code is refused", r.status === 400, JSON.stringify(r.json));
  r = await call("POST", "/api/auth/verify-otp", { email: "b@x.com", otp: sentCodes["b@x.com"] });
  t("code verifies", r.status === 200);
  r = await call("POST", "/api/auth/register-seeker", signup("B@x.com "));
  t("sign-up after verifying succeeds (email case/space ignored)", r.status === 200 && r.json.token, JSON.stringify(r.json));
  t("used code is removed after sign-up", !otp.has("b@x.com"));
  r = await call("POST", "/api/auth/register-seeker", signup("b2@x.com"));
  t("a verified code for another email doesn't help", r.status === 400);
  await call("POST", "/api/auth/send-otp", { email: "c@x.com" });
  await call("POST", "/api/auth/verify-otp", { email: "c@x.com", otp: sentCodes["c@x.com"] });
  otp.get("c@x.com").createdAt = new Date(Date.now() - 61 * 60 * 1000);
  r = await call("POST", "/api/auth/register-seeker", signup("c@x.com"));
  t("verification older than 60 minutes is refused", r.status === 400);

  // ---- P1-01: limits ----
  ipN = 50;
  for (let i = 0; i < 10; i++) await call("POST", "/api/auth/login", { identifier: "seek@x.com", password: "wrong" + i }, null, `10.1.0.${i}`);
  r = await call("POST", "/api/auth/login", { identifier: "seek@x.com", password: "seek-pass" }, null, "10.1.0.99");
  t("11th attempt on one account within 15 min is limited (even from new IP)", r.status === 429 && r.headers.get("retry-after"), r.status);
  r = await call("POST", "/api/auth/login", { identifier: "rec@x.com", password: "rec-pass" }, null, "10.1.0.99");
  t("other accounts are unaffected", r.status === 200, JSON.stringify(r.json));
  for (let i = 0; i < 3; i++) await call("POST", "/api/auth/login", { identifier: "rec@x.com", password: "bad" }, null, "10.2.0.1");
  r = await call("POST", "/api/auth/login", { identifier: "rec@x.com", password: "rec-pass" }, null, "10.2.0.1");
  t("successful login after a few failures works", r.status === 200);
  for (let i = 0; i < 30; i++) await call("POST", "/api/auth/login", { identifier: `nobody${i}@x.com`, password: "bad" }, null, "10.3.0.1");
  r = await call("POST", "/api/auth/login", { identifier: "rec@x.com", password: "rec-pass" }, null, "10.3.0.1");
  t("one IP with 30 failures across accounts is limited", r.status === 429);
  r = await call("POST", "/api/auth/login", { identifier: "rec@x.com", password: "rec-pass" }, null, "10.3.0.2");
  t("a different IP is not affected", r.status === 200);
  r = await call("POST", "/api/auth/login", { identifier: "+91 98110 00002", password: "rec-pass" }, null, "10.4.0.1");
  t("phone login still works", r.status === 200, JSON.stringify(r.json));
  // set-new-password shares the login limit
  for (let i = 0; i < 10; i++) await call("POST", "/api/auth/set-new-password", { identifier: "rec@x.com", temporaryPassword: "nope" + i, newPassword: "abcdef" }, null, `10.5.0.${i}`);
  r = await call("POST", "/api/auth/set-new-password", { identifier: "rec@x.com", temporaryPassword: "rec-pass", newPassword: "abcdef" }, null, "10.5.0.50");
  t("temporary-password guessing is limited too", r.status === 429);
  // codes: per email
  const codeEmail = "limit@x.com";
  let codes429 = 0;
  for (let i = 0; i < 6; i++) { otp.delete(codeEmail); const x = await call("POST", "/api/auth/send-otp", { email: codeEmail }, null, `10.6.0.${i}`); if (x.status === 429) codes429++; }
  t("6th code to one email within an hour is refused", codes429 === 1, codes429);
  // codes: per IP
  let ip429 = 0;
  for (let i = 0; i < 16; i++) { const x = await call("POST", "/api/auth/send-otp", { email: `ip${i}@x.com` }, null, "10.7.0.1"); if (x.status === 429) ip429++; }
  t("16th code from one IP within an hour is refused", ip429 === 1, ip429);
  // wrong-code guessing per IP
  let guess429 = 0;
  for (let i = 0; i < 32; i++) { const e = `g${i}@x.com`; otp.set(e, { codeHash: "00", expiresAt: new Date(Date.now() + 600000), createdAt: new Date(), attempts: 0, verified: false }); const x = await call("POST", "/api/auth/verify-otp", { email: e, otp: "123456" }, null, "10.8.0.1"); if (x.status === 429) guess429++; }
  t("31st wrong code from one IP is refused", guess429 === 2, guess429);

  // ---- P1-04: blocking ----
  r = await call("GET", "/api/jobs/my/listings", null, recTok);
  t("recruiter works before block", r.status === 200, r.status);
  r = await call("POST", "/api/admin/companies/c1/block", { reason: "test" }, admin);
  t("admin blocks company", r.status === 200, JSON.stringify(r.json));
  r = await call("GET", "/api/jobs/my/listings", null, recTok);
  t("blocked company's existing login stops working at once", r.status === 403 && r.json.blocked === true, JSON.stringify(r.json));
  r = await call("POST", "/api/auth/login", { identifier: "9811000002", password: "rec-pass" }, null, "10.9.0.1");
  t("blocked company can't log in (clear message)", r.status === 403 && /blocked/i.test(r.json.error), JSON.stringify(r.json));
  r = await call("GET", "/api/jobs");
  t("public job list excludes blocked companies", JSON.stringify(lastJobWhere).includes('"not":"BLOCKED"'), JSON.stringify(lastJobWhere));
  r = await call("GET", "/api/jobs?company=Acme&q=sales");
  t("company + search filters keep the block filter", JSON.stringify(lastJobWhere).includes('"not":"BLOCKED"') && JSON.stringify(lastJobWhere).includes("Acme") && lastJobWhere.OR, JSON.stringify(lastJobWhere));
  r = await call("GET", "/api/jobs/j1");
  t("blocked company's job page is 404 for the public", r.status === 404);
  r = await call("GET", "/api/jobs/j1", null, admin);
  t("admin can still open it", r.status === 200);
  await call("GET", "/api/jobs/categories");
  t("category counts exclude blocked companies", JSON.stringify(lastGroupWhere || {}).includes("BLOCKED"), JSON.stringify(lastGroupWhere));
  r = await call("POST", "/api/admin/companies/c1/unblock", {}, admin);
  r = await call("GET", "/api/jobs/my/listings", null, recTok);
  t("unblocking restores access", r.status === 200, r.status);
  r = await call("GET", "/api/jobs/j1");
  t("job page public again after unblock", r.status === 200);

  r = await call("GET", "/api/auth/me", null, seekTok);
  const meBefore = r.status;
  r = await call("POST", "/api/admin/seekers/sp1/block", {}, admin);
  t("admin blocks seeker", r.status === 200);
  r = await call("PUT", "/api/auth/profile", { fullName: "X" }, seekTok);
  t("blocked seeker's login stops working", r.status === 403 && r.json.blocked, JSON.stringify(r.json));
  r = await call("POST", "/api/auth/login", { identifier: "seek@x.com", password: "seek-pass" }, null, "10.10.0.1");
  t("blocked seeker can't log in", r.status === 403 || r.status === 429, r.status);
  await call("POST", "/api/admin/seekers/sp1/unblock", {}, admin);
  r = await call("POST", "/api/auth/login", { identifier: "rec@x.com", password: "rec-pass" }, null, "10.10.0.2");
  r = await call("PUT", "/api/auth/profile", { fullName: "Seeker" }, seekTok);
  t("unblocked seeker works again", r.status !== 403, r.status);
  t("admins are never checked as blocked", (await call("GET", "/api/admin/settings", null, admin)).status === 200);

  // temp password strength
  const src = require("fs").readFileSync(path.join(backend, "src/routes/adminRoutes.js"), "utf8");
  t("approval temp password uses secure random", !/Math\.random\(\) \* 90000/.test(src) && /generateTempPassword\(\)/.test(src));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}, 1500);
