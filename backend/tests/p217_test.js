// P2-17 sub-admin roles: real route code, in-memory users, no emails sent.
const path = require("path");
const backend = path.resolve(process.argv[2]);
process.env.NODE_ENV = "test"; process.env.JWT_SECRET = "test-secret";
const req = (m) => require(require.resolve(m, { paths: [backend] }));
const jwt = req("jsonwebtoken");

const users = {
  boss: { id: "boss", email: "admin@torbit.in", role: "ADMIN", adminRole: null, adminName: null, createdAt: new Date(1) },
  appr: { id: "appr", email: "a@x.com", role: "ADMIN", adminRole: "APPROVALS", adminName: "Asha", createdAt: new Date(2) },
  jobs: { id: "jobs", email: "j@x.com", role: "ADMIN", adminRole: "JOBS", adminName: "Jay", createdAt: new Date(3) },
  supp: { id: "supp", email: "s@x.com", role: "ADMIN", adminRole: "SUPPORT", adminName: "Sam", createdAt: new Date(4) },
  view: { id: "view", email: "v@x.com", role: "ADMIN", adminRole: "VIEWER", adminName: "Vic", createdAt: new Date(5) },
  gone: { id: "gone", email: "g@x.com", role: "ADMIN", adminRole: "REVOKED", adminName: "Gil", createdAt: new Date(6) },
  seek: { id: "seek", email: "seeker@x.com", role: "JOB_SEEKER", adminRole: null, createdAt: new Date(7) },
};
const emails = [];
const pick = (u, select) => (u && select ? Object.fromEntries(Object.keys(select).map((k) => [k, u[k]])) : u);
const fm = (impl) => new Proxy(impl, { get: (t, k) => (k in t ? t[k] : async () => (k === "findMany" ? [] : null)) });
class P {
  constructor() {
    this.user = fm({
      findUnique: async ({ where, select }) => pick(Object.values(users).find((u) => u.id === where.id || u.email === where.email) || null, select),
      findMany: async ({ where }) => Object.values(users).filter((u) => u.role === where.role && (!where.NOT || u.id !== where.NOT.id)),
      create: async ({ data }) => { const u = { id: "new" + Object.keys(users).length, createdAt: new Date(), ...data }; users[u.id] = u; return u; },
      update: async ({ where, data }) => { const u = Object.values(users).find((x) => x.id === where.id); Object.assign(u, data); return u; },
    });
    this.job = fm({
      findUnique: async () => ({ id: "j1", status: "ACTIVE", company: { userId: "rec1", companyName: "C" } }),
      update: async (a) => ({ id: "j1", ...a.data }), delete: async () => ({}), findMany: async () => [],
    });
    this.companyProfile = fm({ findUnique: async () => ({ id: "c1", userId: "u9", user: { email: "hr@c.com" } }), update: async (a) => ({ id: "c1", companyName: "C", workEmail: "hr@c.com", ...a.data }) });
    this.seekerProfile = fm({ findUnique: async () => ({ id: "s1", skills: "" }), update: async () => ({ id: "s1" }), findMany: async () => [] });
    this.application = fm({ findUnique: async () => ({ id: "a1", status: "APPLIED", job: { company: { userId: "rec1" } } }), update: async (a) => ({ id: "a1", ...a.data, seeker: { userId: "seek" }, job: {} }) });
    this.adminAuditLog = fm({ create: async () => ({}) });
    this.category = fm({ deleteMany: async () => ({}) });
    this.$connect = async () => {};
  }
}
const pp = require.resolve("@prisma/client", { paths: [backend] });
require.cache[pp] = { id: pp, filename: pp, loaded: true, exports: { PrismaClient: P } };
const ep = path.join(backend, "src/services/emailService.js");
require.cache[ep] = { id: ep, filename: ep, loaded: true, exports: new Proxy({}, { get: (t, name) => async (...a) => { emails.push([String(name), a]); return {}; } }) };

const express = req("express");
const app = express(); app.use(express.json());
app.use("/api/admin", require(path.join(backend, "src/routes/adminRoutes.js")));
app.use("/api/jobs", require(path.join(backend, "src/routes/jobRoutes.js")));
app.use("/api/applications", require(path.join(backend, "src/routes/applicationRoutes.js")));
const T = (id) => jwt.sign({ id, role: users[id].role, email: users[id].email }, "test-secret");

let pass = 0, fail = 0;
const server = app.listen(0, async () => {
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (who, m, p, body) => { const r = await fetch(base + p, { method: m, headers: { "Content-Type": "application/json", Authorization: `Bearer ${T(who)}` }, body: body ? JSON.stringify(body) : undefined }); let j = null; try { j = await r.json(); } catch {} return { status: r.status, json: j }; };
  const t = async (name, fn, check) => { const r = await fn(); const ok = check(r); ok ? pass++ : fail++; console.log(`${ok ? "PASS" : "FAIL"}  ${name} -> ${r.status}${ok ? "" : " " + JSON.stringify(r.json).slice(0, 160)}`); };
  const ok = (r) => r.status === 200, no = (r) => r.status === 403;

  // who can do what
  await t("viewer can view stats", () => call("view", "GET", "/api/admin/categories"), ok);
  await t("viewer cannot delete a job", () => call("view", "DELETE", "/api/admin/jobs/j1"), no);
  await t("approvals can approve a company", () => call("appr", "POST", "/api/admin/companies/c1/request-info", { message: "GST" }), ok);
  await t("approvals cannot block a company", () => call("appr", "POST", "/api/admin/companies/c1/block"), no);
  await t("approvals cannot change settings", () => call("appr", "PUT", "/api/admin/settings", { x: 1 }), no);
  await t("jobs role can delete a job", () => call("jobs", "DELETE", "/api/admin/jobs/j1"), ok);
  await t("jobs role passes the role check for application status", () => call("jobs", "PATCH", "/api/admin/applications/a1", { status: "SHORTLISTED" }), (r) => r.json?.code !== "ROLE_FORBIDDEN");
  await t("viewer is refused by the role check for application status", () => call("view", "PATCH", "/api/admin/applications/a1", { status: "SHORTLISTED" }), (r) => r.json?.code === "ROLE_FORBIDDEN");
  await t("jobs role cannot approve companies", () => call("jobs", "POST", "/api/admin/companies/c1/approve"), no);
  await t("support can block a candidate", () => call("supp", "POST", "/api/admin/seekers/s1/block"), ok);
  await t("support cannot delete categories", () => call("supp", "DELETE", "/api/admin/categories/Legal"), no);
  await t("refusal message names the role", () => call("supp", "DELETE", "/api/admin/jobs/j1"), (r) => no(r) && /Support Admin/.test(r.json.error));
  await t("removed admin is refused everywhere", () => call("gone", "GET", "/api/admin/stats"), no);
  await t("/me returns own role", () => call("appr", "GET", "/api/admin/me"), (r) => ok(r) && r.json.admin.role === "APPROVALS" && r.json.admin.name === "Asha");
  await t("legacy admin (no role set) is Super Admin", () => call("boss", "GET", "/api/admin/me"), (r) => ok(r) && r.json.admin.role === "SUPER");

  // side doors (shared routes accept admin logins)
  await t("viewer cannot delete via /api/jobs", () => call("view", "DELETE", "/api/jobs/j1"), no);
  await t("approvals cannot change job status via /api/jobs", () => call("appr", "PATCH", "/api/jobs/j1/status", { status: "CLOSED" }), no);
  await t("jobs role can change job status via /api/jobs", () => call("jobs", "PATCH", "/api/jobs/j1/status", { status: "PAUSED" }), ok);
  await t("support cannot change application via /api/applications", () => call("supp", "PATCH", "/api/applications/a1/status", { status: "SELECTED" }), no);
  await t("super can change application via /api/applications", () => call("boss", "PATCH", "/api/applications/a1/status", { status: "SELECTED" }), ok);

  // managing administrators
  await t("only Super Admin can list admins", () => call("jobs", "GET", "/api/admin/sub-admins"), no);
  await t("Super Admin lists active admins (removed hidden)", () => call("boss", "GET", "/api/admin/sub-admins"), (r) => ok(r) && r.json.admins.length === 5 && !r.json.admins.some((a) => a.email === "g@x.com"));
  await t("add admin: creates account + sends invite, no password in response", () => call("boss", "POST", "/api/admin/sub-admins", { name: "Neha", email: "Neha@X.com", role: "viewer" }),
    (r) => ok(r) && r.json.admin.role === "VIEWER" && !r.json.temporaryPassword && emails.some(([n, a]) => n === "sendAdminInviteEmail" && a[0] === "neha@x.com" && /^Torbit-[0-9a-f]{12}$/.test(a[3])));
  await t("add admin: email of a seeker account refused", () => call("boss", "POST", "/api/admin/sub-admins", { name: "X", email: "seeker@x.com", role: "VIEWER" }), (r) => r.status === 400);
  await t("add admin: existing admin refused", () => call("boss", "POST", "/api/admin/sub-admins", { name: "X", email: "j@x.com", role: "VIEWER" }), (r) => r.status === 400);
  await t("add admin: invalid role refused", () => call("boss", "POST", "/api/admin/sub-admins", { name: "X", email: "q@x.com", role: "GOD" }), (r) => r.status === 400);
  await t("change role: viewer -> jobs", () => call("boss", "PATCH", "/api/admin/sub-admins/view", { role: "JOBS" }), (r) => ok(r) && users.view.adminRole === "JOBS");
  await t("can't change own role", () => call("boss", "PATCH", "/api/admin/sub-admins/boss", { role: "VIEWER" }), (r) => r.status === 400 && users.boss.adminRole === null);
  await t("can't remove yourself", () => call("boss", "DELETE", "/api/admin/sub-admins/boss"), (r) => r.status === 400);
  await t("remove admin: revoked + password replaced", () => { const old = users.supp.passwordHash; return call("boss", "DELETE", "/api/admin/sub-admins/supp").then((r) => ({ ...r, changed: users.supp.passwordHash && users.supp.passwordHash !== old })); },
    (r) => ok(r) && users.supp.adminRole === "REVOKED" && r.changed);
  await t("removed admin's open session stops working", () => call("supp", "POST", "/api/admin/seekers/s1/block"), no);
  await t("re-adding a removed admin works", () => call("boss", "POST", "/api/admin/sub-admins", { name: "Sam", email: "s@x.com", role: "SUPPORT" }), (r) => ok(r) && users.supp.adminRole === "SUPPORT");
  // last Super Admin protection
  users.boss2 = { id: "boss2", email: "b2@x.com", role: "ADMIN", adminRole: "SUPER", adminName: "B2", createdAt: new Date(8) };
  await t("demote another Super Admin while one remains", () => call("boss", "PATCH", "/api/admin/sub-admins/boss2", { role: "VIEWER" }), (r) => ok(r) && users.boss2.adminRole === "VIEWER");
  await t("demoted admin can no longer manage admins", () => call("boss2", "DELETE", "/api/admin/sub-admins/boss"), (r) => r.json?.code === "ROLE_FORBIDDEN");

  console.log(`\n${pass} passed, ${fail} failed`); server.close(); process.exit(fail ? 1 : 0);
});
