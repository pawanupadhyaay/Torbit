// P0 permission tests: real route code, in-memory fake Prisma, fake Google.
// Usage: node p0_test.js <backend dir>
const path = require("path");
const backend = path.resolve(process.argv[2]);
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret";
process.env.GOOGLE_CLIENT_ID = "torbit-client";
const req = (m) => require(require.resolve(m, { paths: [backend] }));

// ---- fake data
const db = {
  users: {
    admin: { id: "u-admin", email: "admin@x.com", role: "ADMIN", passwordHash: "" },
    rec1: { id: "u-rec1", email: "rec1@x.com", role: "RECRUITER", passwordHash: "" },
    rec2: { id: "u-rec2", email: "rec2@x.com", role: "RECRUITER", passwordHash: "" },
    seeker: { id: "u-seek", email: "seek@x.com", role: "JOB_SEEKER", passwordHash: "" },
  },
  job: { id: "job1", status: "ACTIVE", company: { id: "c1", userId: "u-rec1", companyName: "C1" } },
  app: { id: "app1", status: "APPLIED", seekerId: "s1", jobId: "job1" },
};
const bcrypt = req("bcryptjs");
db.users.rec1.passwordHash = bcrypt.hashSync("Temp#123", 4);
const calls = [];
const fakeModel = (name, impl = {}) => new Proxy(impl, {
  get: (t, k) => t[k] || (async (...a) => { calls.push(`${name}.${String(k)}`); return Array.isArray(t.__list) ? t.__list : null; }),
});
class FakePrisma {
  constructor() {
    this.job = fakeModel("job", {
      findUnique: async () => JSON.parse(JSON.stringify(db.job)),
      update: async ({ data }) => { calls.push("job.update"); return { ...db.job, ...data }; },
      delete: async () => { calls.push("job.delete"); return db.job; },
    });
    this.application = fakeModel("application", {
      findUnique: async () => ({ ...db.app, job: { company: { userId: db.job.company.userId } } }),
      update: async ({ data }) => { calls.push("application.update"); return { ...db.app, ...data, seeker: { id: "s1", userId: "u-seek", fullName: "S" }, job: db.job }; },
    });
    this.user = fakeModel("user", {
      findUnique: async ({ where } = {}) => Object.values(db.users).find((u) => u.id === where?.id) || ({ email: "seek@x.com" }),
      findFirst: async ({ where }) => {
        const em = where.OR?.[0]?.email;
        return Object.values(db.users).find((u) => u.email === em) ? { ...Object.values(db.users).find((u) => u.email === em), companyProfile: null, seekerProfile: null } : null;
      },
      findMany: async ({ where }) => {
        const ems = (where.OR || []).map((c) => c.email).filter(Boolean);
        return Object.values(db.users).filter((u) => ems.includes(u.email)).map((u) => ({ ...u, companyProfile: null, seekerProfile: null }));
      },
      update: async () => { calls.push("user.update"); return {}; },
    });
    for (const m of ["seekerProfile", "companyProfile", "category", "jobAlert", "adminAuditLog"]) this[m] = fakeModel(m, { __list: [] });
    this.$queryRaw = async () => 1;
    this.$connect = async () => {};
  }
}
const prismaPath = require.resolve("@prisma/client", { paths: [backend] });
require.cache[prismaPath] = { id: prismaPath, filename: prismaPath, loaded: true, exports: { PrismaClient: FakePrisma } };

// keep email/push from doing anything
const emailPath = path.join(backend, "src/services/emailService.js");
require.cache[emailPath] = { id: emailPath, filename: emailPath, loaded: true, exports: new Proxy({}, { get: () => async () => ({}) }) };

// fake Google tokeninfo / userinfo
const realFetch = global.fetch;
global.fetch = async (url, opts) => {
  url = String(url);
  if (url.includes("tokeninfo")) {
    const tok = decodeURIComponent(url.split("=")[1]);
    const good = { aud: "torbit-client", azp: "torbit-client", email: "new@x.com", email_verified: "true", iss: "accounts.google.com" };
    const map = { good, otherapp: { ...good, aud: "evil-app", azp: "evil-app" }, unverified: { ...good, email_verified: "false" } };
    const body = map[tok];
    return { ok: !!body, json: async () => body };
  }
  if (url.includes("userinfo")) return { ok: true, json: async () => ({ name: "New User" }) };
  if (url.startsWith("http://127.0.0.1")) return realFetch(url, opts);
  return { ok: false, json: async () => ({}) };
};

const express = req("express");
const jwt = req("jsonwebtoken");
const { authenticateToken, optionalAuth } = require(path.join(backend, "src/middleware/authMiddleware.js"));
const app = express();
app.use(express.json());
app.use("/api/admin", require(path.join(backend, "src/routes/adminRoutes.js")));
app.use("/api/jobs", require(path.join(backend, "src/routes/jobRoutes.js")));
app.use("/api/applications", require(path.join(backend, "src/routes/applicationRoutes.js")));
app.use("/api/notifications", require(path.join(backend, "src/routes/notificationRoutes.js")));
app.use("/api/auth", require(path.join(backend, "src/routes/authRoutes.js")));

const tok = (u) => jwt.sign({ id: u.id, email: u.email, role: u.role }, "test-secret");
const T = { admin: tok(db.users.admin), rec1: tok(db.users.rec1), rec2: tok(db.users.rec2), seeker: tok(db.users.seeker) };

let pass = 0, fail = 0;
const server = app.listen(0, async () => {
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (method, p, { token, body } = {}) => {
    const r = await realFetch(base + p, { method, headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    let json = null; try { json = await r.json(); } catch {}
    return { status: r.status, json };
  };
  const expect = async (name, fn, check) => {
    calls.length = 0;
    const r = await fn();
    const ok = check(r);
    ok ? pass++ : fail++;
    console.log(`${ok ? "PASS" : "FAIL"}  ${name}  -> ${r.status}${ok ? "" : " " + JSON.stringify(r.json).slice(0, 160)}`);
  };

  // P0-01 admin API
  await expect("admin stats, no token = 401", () => call("GET", "/api/admin/stats"), (r) => r.status === 401);
  await expect("admin settings PUT, no token = 401", () => call("PUT", "/api/admin/settings", { body: { x: 1 } }), (r) => r.status === 401);
  await expect("admin stats, seeker token = 403", () => call("GET", "/api/admin/stats", { token: T.seeker }), (r) => r.status === 403);
  await expect("admin stats, recruiter token = 403", () => call("GET", "/api/admin/stats", { token: T.rec1 }), (r) => r.status === 403);
  await expect("admin categories, admin token passes auth", () => call("GET", "/api/admin/categories", { token: T.admin }), (r) => r.status !== 401 && r.status !== 403);

  // P0-02 set-new-password
  await expect("set-new-password without temp password = 400, no update", () => call("POST", "/api/auth/set-new-password", { body: { identifier: "rec1@x.com", newPassword: "hacked123" } }), (r) => r.status === 400 && !calls.includes("user.update"));
  await expect("set-new-password wrong temp password = 400, no update", () => call("POST", "/api/auth/set-new-password", { body: { identifier: "rec1@x.com", temporaryPassword: "nope", newPassword: "hacked123" } }), (r) => r.status === 400 && !calls.includes("user.update"));
  await expect("set-new-password unknown account = same 400", () => call("POST", "/api/auth/set-new-password", { body: { identifier: "ghost@x.com", temporaryPassword: "x", newPassword: "hacked123" } }), (r) => r.status === 400);
  await expect("set-new-password correct temp password = 200", () => call("POST", "/api/auth/set-new-password", { body: { identifier: "rec1@x.com", temporaryPassword: "Temp#123", newPassword: "newpass123" } }), (r) => r.status === 200 && calls.includes("user.update"));

  // P0-03 Google
  await expect("google with only userInfo = rejected", () => call("POST", "/api/auth/google", { body: { userInfo: { email: "admin@x.com" } } }), (r) => r.status === 400 && !r.json?.token);
  await expect("google token for another app = 401", () => call("POST", "/api/auth/google", { body: { accessToken: "otherapp" } }), (r) => r.status === 401);
  await expect("google unverified email = 401", () => call("POST", "/api/auth/google", { body: { credential: "unverified" } }), (r) => r.status === 401);
  await expect("google valid token reaches role selection", () => call("POST", "/api/auth/google", { body: { accessToken: "good" } }), (r) => r.status === 200 && r.json?.needsRoleSelection === true && r.json?.email === "new@x.com");

  // P0-04 jobs
  await expect("seeker PATCH job status = 403", () => call("PATCH", "/api/jobs/job1/status", { token: T.seeker, body: { status: "CLOSED" } }), (r) => r.status === 403 && !calls.includes("job.update"));
  await expect("seeker DELETE job = 403", () => call("DELETE", "/api/jobs/job1", { token: T.seeker }), (r) => r.status === 403 && !calls.includes("job.delete"));
  await expect("other recruiter DELETE job = 403", () => call("DELETE", "/api/jobs/job1", { token: T.rec2 }), (r) => r.status === 403 && !calls.includes("job.delete"));
  await expect("owner PATCH invalid status = 400", () => call("PATCH", "/api/jobs/job1/status", { token: T.rec1, body: { status: "HACKED" } }), (r) => r.status === 400);
  await expect("owner PATCH job status = 200", () => call("PATCH", "/api/jobs/job1/status", { token: T.rec1, body: { status: "PAUSED" } }), (r) => r.status === 200 && calls.includes("job.update"));
  await expect("admin DELETE job = 200", () => call("DELETE", "/api/jobs/job1", { token: T.admin }), (r) => r.status === 200 && calls.includes("job.delete"));

  // P0-05 applications
  await expect("seeker PATCH application = 403", () => call("PATCH", "/api/applications/app1/status", { token: T.seeker, body: { status: "SELECTED" } }), (r) => r.status === 403 && !calls.includes("application.update"));
  await expect("other recruiter PATCH application = 403", () => call("PATCH", "/api/applications/app1/status", { token: T.rec2, body: { status: "SELECTED" } }), (r) => r.status === 403 && !calls.includes("application.update"));
  await expect("owner PATCH application invalid status = 400", () => call("PATCH", "/api/applications/app1", { token: T.rec1, body: { status: "PWNED" } }), (r) => r.status === 400);
  await expect("owner PATCH application = 200, no user record in response", () => call("PATCH", "/api/applications/app1/status", { token: T.rec1, body: { status: "SHORTLISTED" } }), (r) => r.status === 200 && !JSON.stringify(r.json).includes("passwordHash") && !r.json.application.seeker.user);

  // P0-07 push
  await expect("push subscribe, no token = 401", () => call("POST", "/api/notifications/subscribe", { body: { subscription: { endpoint: "e", keys: {} } } }), (r) => r.status === 401);
  await expect("push subscribe, seeker token = 403", () => call("POST", "/api/notifications/subscribe", { token: T.seeker, body: { subscription: { endpoint: "e", keys: {} } } }), (r) => r.status === 403);
  await expect("push test-admin, no token = 401", () => call("POST", "/api/notifications/test-admin", { body: {} }), (r) => r.status === 401);

  console.log(`\n${pass} passed, ${fail} failed`);
  server.close();
  process.exit(fail ? 1 : 0);
});
