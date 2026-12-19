// Round 1 tests: login lookup, /auth/me, change-password, link cleaning.
const path = require("path");
const backend = path.resolve(process.argv[2]);
process.env.NODE_ENV = "test"; process.env.JWT_SECRET = "test-secret";
const req = (m) => require(require.resolve(m, { paths: [backend] }));
const bcrypt = req("bcryptjs"); const jwt = req("jsonwebtoken");
const H = (p) => bcrypt.hashSync(p, 4);

const users = [
  { id: "u1", email: "seek@x.com", role: "JOB_SEEKER", passwordHash: H("pass-one"), seekerProfile: { id: "s1", fullName: "S One", phone: "9876543210" }, companyProfile: null },
  { id: "u2", email: "rec@x.com", role: "RECRUITER", passwordHash: H("pass-two"), seekerProfile: null, companyProfile: { id: "c2", companyName: "C2", workEmail: "hr@c2.com", phone: "+91 9800000000", status: "APPROVED" } },
  { id: "u3", email: "rec3@x.com", role: "RECRUITER", passwordHash: H("pass-three"), seekerProfile: null, companyProfile: { id: "c3", companyName: "C3", workEmail: "hr@c3.com", phone: "9800000000", status: "APPROVED" } },
  { id: "u4", email: "other@x.com", role: "JOB_SEEKER", passwordHash: H("pass-four"), seekerProfile: { id: "s4", fullName: "S Four", phone: "919876500000" }, companyProfile: null },
];
const updates = [];
const matchWhere = (u, w) => (w.OR || []).some((c) =>
  (c.email && u.email === c.email) ||
  (c.companyProfile?.workEmail && u.companyProfile?.workEmail === c.companyProfile.workEmail) ||
  (c.seekerProfile?.phone?.contains && (u.seekerProfile?.phone || "").includes(c.seekerProfile.phone.contains)) ||
  (c.companyProfile?.phone?.contains && (u.companyProfile?.phone || "").includes(c.companyProfile.phone.contains)));
const clone = (o) => JSON.parse(JSON.stringify(o));
const noop = (name) => new Proxy({}, { get: (t, k) => k in t ? t[k] : async (a) => { updates.push([name, k, a]); return name === "seekerProfile" && k === "upsert" ? { ...a.update } : null; } });
class FakePrisma {
  constructor() {
    this.user = {
      findMany: async ({ where }) => clone(users.filter((u) => matchWhere(u, where))),
      findUnique: async ({ where }) => clone(users.find((u) => u.id === where.id || u.email === where.email) || null),
      findFirst: async ({ where }) => clone(users.find((u) => matchWhere(u, where)) || null),
      update: async (a) => { updates.push(["user", "update", a]); return {}; },
    };
    this.job = { findUnique: async () => ({ id: "j1", status: "ACTIVE", customQuestions: null, company: { companyName: "C", user: { email: "c@x.com" } } }), findMany: async () => [] };
    this.application = { findFirst: async () => null, create: async (a) => { updates.push(["application", "create", a]); return { id: "a1" }; } };
    for (const m of ["seekerProfile", "companyProfile", "category", "jobAlert"]) this[m] = noop(m);
    this.seekerProfile.findUnique = async () => ({ id: "s1", fullName: "S", phone: "9" });
    this.$connect = async () => {};
  }
}
const pp = require.resolve("@prisma/client", { paths: [backend] });
require.cache[pp] = { id: pp, filename: pp, loaded: true, exports: { PrismaClient: FakePrisma } };
const ep = path.join(backend, "src/services/emailService.js");
require.cache[ep] = { id: ep, filename: ep, loaded: true, exports: new Proxy({}, { get: () => async () => ({}) }) };

const express = req("express");
const app = express(); app.use(express.json());
app.use("/api/auth", require(path.join(backend, "src/routes/authRoutes.js")));
app.use("/api/applications", require(path.join(backend, "src/routes/applicationRoutes.js")));
const tok = (u, ageSec = 0) => jwt.sign({ id: u.id, email: u.email, role: u.role, iat: Math.floor(Date.now() / 1000) - ageSec }, "test-secret");

let pass = 0, fail = 0;
const server = app.listen(0, async () => {
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (m, p, { token, body } = {}) => { const r = await fetch(base + p, { method: m, headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined }); let j = null; try { j = await r.json(); } catch {} return { status: r.status, json: j }; };
  const t = async (name, fn, check) => { updates.length = 0; const r = await fn(); const ok = check(r); ok ? pass++ : fail++; console.log(`${ok ? "PASS" : "FAIL"}  ${name} -> ${r.status}${ok ? "" : " " + JSON.stringify(r.json).slice(0, 200)}`); };
  const login = (identifier, password) => call("POST", "/api/auth/login", { body: { identifier, password } });
  const GEN = "Invalid email/phone or password. Please check and try again.";

  // P1-06 login lookup
  await t("email login works", () => login("seek@x.com", "pass-one"), (r) => r.status === 200 && r.json.user.id === "u1");
  await t("work-email login works", () => login("HR@C2.com", "pass-two"), (r) => r.status === 200 && r.json.user.id === "u2");
  await t("10-digit phone login works", () => login("9876543210", "pass-one"), (r) => r.status === 200 && r.json.user.id === "u1");
  await t("+91 formatted phone works", () => login("+91 98765 43210", "pass-one"), (r) => r.status === 200 && r.json.user.id === "u1");
  await t("leading 0 phone works", () => login("09876543210", "pass-one"), (r) => r.status === 200);
  await t("stored with country code matches", () => login("9876500000", "pass-four"), (r) => r.status === 200 && r.json.user.id === "u4");
  await t("partial phone (6 digits) no longer logs in", () => login("987654", "pass-one"), (r) => r.status === 401);
  await t("shared phone: second account's password works", () => login("9800000000", "pass-three"), (r) => r.status === 200 && r.json.user.id === "u3");
  await t("shared phone: first account's password works", () => login("9800000000", "pass-two"), (r) => r.status === 200 && r.json.user.id === "u2");
  await t("wrong password = generic message", () => login("seek@x.com", "nope"), (r) => r.status === 401 && r.json.error === GEN);
  await t("unknown account = same message", () => login("ghost@x.com", "nope"), (r) => r.status === 401 && r.json.error === GEN);
  await t("login response has no password hash", () => login("seek@x.com", "pass-one"), (r) => !JSON.stringify(r.json).includes("passwordHash"));
  await t("set-new-password via phone + temp password", () => call("POST", "/api/auth/set-new-password", { body: { identifier: "+919800000000", temporaryPassword: "pass-three", newPassword: "newpass1" } }), (r) => r.status === 200 && updates.some((u) => u[0] === "user" && u[2].where.id === "u3"));

  // P1-07 /auth/me
  await t("/auth/me has no password hash", () => call("GET", "/api/auth/me", { token: tok(users[0]) }), (r) => r.status === 200 && r.json.user && !("passwordHash" in r.json.user));

  // P1-08 change-password
  await t("change-password: correct current password", () => call("POST", "/api/auth/change-password", { token: tok(users[0], 3600), body: { currentPassword: "pass-one", newPassword: "abcdef1" } }), (r) => r.status === 200);
  await t("change-password: wrong current password", () => call("POST", "/api/auth/change-password", { token: tok(users[0], 60), body: { currentPassword: "bad", newPassword: "abcdef1" } }), (r) => r.status === 400);
  await t("change-password: none, logged in 1h ago = refused", () => call("POST", "/api/auth/change-password", { token: tok(users[0], 3600), body: { newPassword: "abcdef1" } }), (r) => r.status === 400 && !updates.some((u) => u[0] === "user"));
  await t("change-password: none, logged in 2 min ago = allowed", () => call("POST", "/api/auth/change-password", { token: tok(users[0], 120), body: { newPassword: "abcdef1" } }), (r) => r.status === 200);

  // P1-03 links
  await t("apply with javascript: resume link = 400", () => call("POST", "/api/applications", { token: tok(users[0]), body: { jobId: "j1", resumeUrl: "javascript:alert(1)" } }), (r) => r.status === 400 && !updates.some((u) => u[0] === "application"));
  await t("apply with normal resume, bad portfolio stored empty", () => call("POST", "/api/applications", { token: tok(users[0]), body: { jobId: "j1", resumeUrl: "https://cdn/x.pdf", portfolioUrl: "javascript:alert(1)" } }), (r) => r.status === 200 && updates.find((u) => u[0] === "application")[2].data.portfolioUrl === "");
  await t("apply keeps a normal portfolio link", () => call("POST", "/api/applications", { token: tok(users[0]), body: { jobId: "j1", resumeUrl: "https://cdn/x.pdf", portfolioUrl: "linkedin.com/in/me" } }), (r) => r.status === 200 && updates.find((u) => u[0] === "application")[2].data.portfolioUrl === "linkedin.com/in/me");
  await t("profile: javascript: portfolio saved as null", () => call("PUT", "/api/auth/profile", { token: tok(users[0]), body: { portfolioUrl: "javascript:alert(1)" } }), (r) => r.status === 200 && updates.find((u) => u[0] === "seekerProfile" && u[1] === "upsert")[2].update.portfolioUrl === null);

  console.log(`\n${pass} passed, ${fail} failed`); server.close(); process.exit(fail ? 1 : 0);
});
