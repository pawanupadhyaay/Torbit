// P2 round A backend tests (stand-in database, no emails sent).
const path = require("path");
const backend = path.resolve(process.argv[2]);
process.env.NODE_ENV = "test"; process.env.JWT_SECRET = "test-secret";
const req = (m) => require(require.resolve(m, { paths: [backend] }));
const jwt = req("jsonwebtoken");

const state = { job: null, seeker: null, audit: [], appCreates: 0, emails: [], settings: { notifications: { companyRejectionEmail: true } } };
const fakeModel = (impl) => new Proxy(impl, { get: (t, k) => (k in t ? t[k] : async () => null) });
class FakePrisma {
  constructor() {
    this.seekerProfile = fakeModel({ findUnique: async () => state.seeker });
    this.job = fakeModel({
      findUnique: async () => state.job,
      groupBy: async () => [{ department: "Sales", _count: { _all: 2 } }, { department: "Legal", _count: { _all: 1 } }],
      findMany: async () => [],
    });
    this.application = fakeModel({ findFirst: async () => null, create: async () => { state.appCreates++; return { id: "a1" }; } });
    this.category = fakeModel({ findMany: async () => [{ id: "c1", name: "Sales", slug: "sales", jobCount: 40 }, { id: "c2", name: "Legal", slug: "legal", jobCount: 9 }, { id: "c3", name: "IT", slug: "it", jobCount: 5 }] });
    this.companyProfile = fakeModel({
      findUnique: async () => ({ id: "co1", companyName: "Acme & Sons", workEmail: "hr@acme.com", userId: "u9", user: { email: "hr@acme.com" } }),
      update: async (a) => ({ id: "co1", companyName: "Acme & Sons", workEmail: "hr@acme.com", status: a.data.status || "PENDING", user: { email: "hr@acme.com" } }),
    });
    this.adminAuditLog = fakeModel({
      create: async (a) => { state.audit.push(a.data); return a.data; },
      findMany: async () => state.audit.map((d, i) => ({ id: "l" + i, createdAt: new Date(), admin: { email: "admin@x.com" }, ...d })),
    });
    this.user = fakeModel({ findUnique: async ({ where }) => (where.id === "admin1" ? { role: "ADMIN", adminRole: null } : null) });
    this.$connect = async () => {};
  }
}
const pp = require.resolve("@prisma/client", { paths: [backend] });
require.cache[pp] = { id: pp, filename: pp, loaded: true, exports: { PrismaClient: FakePrisma } };
const ep = path.join(backend, "src/services/emailService.js");
require.cache[ep] = { id: ep, filename: ep, loaded: true, exports: new Proxy({}, { get: (t, name) => async (...a) => { state.emails.push(String(name)); return {}; } }) };
const sp = path.join(backend, "src/services/settingsService.js");
require.cache[sp] = { id: sp, filename: sp, loaded: true, exports: { getSettings: () => state.settings, updateSettings: (b) => ({ ...state.settings, ...b }) } };

const express = req("express");
const app = express(); app.use(express.json());
app.use("/api/applications", require(path.join(backend, "src/routes/applicationRoutes.js")));
app.use("/api/jobs", require(path.join(backend, "src/routes/jobRoutes.js")));
app.use("/api/admin", require(path.join(backend, "src/routes/adminRoutes.js")));
const seekerTok = jwt.sign({ id: "u1", role: "JOB_SEEKER", email: "s@x.com" }, "test-secret");
const adminTok = jwt.sign({ id: "admin1", role: "ADMIN", email: "admin@x.com" }, "test-secret");

let pass = 0, fail = 0;
const server = app.listen(0, async () => {
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (m, p, { token, body } = {}) => { const r = await fetch(base + p, { method: m, headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined }); let j = null; try { j = await r.json(); } catch {} return { status: r.status, json: j }; };
  const t = async (name, setup, fn, check) => { setup && setup(); state.appCreates = 0; state.emails = []; state.audit.length = state.audit.length; const r = await fn(); const ok = check(r); ok ? pass++ : fail++; console.log(`${ok ? "PASS" : "FAIL"}  ${name} -> ${r.status}${ok ? "" : " " + JSON.stringify(r.json).slice(0, 180)}`); };
  const apply = (body = {}) => call("POST", "/api/applications", { token: seekerTok, body: { jobId: "j1", resumeUrl: "https://cdn/r.pdf", ...body } });
  const job = (status, cstatus = "APPROVED") => ({ id: "j1", status, customQuestions: null, company: { companyName: "C", status: cstatus, user: { email: "c@x.com" } } });

  // P2-15
  await t("apply to ACTIVE job at approved company", () => { state.job = job("ACTIVE"); state.seeker = { id: "s1", experience: "Fresher" }; }, () => apply(), (r) => r.status === 200 && state.appCreates === 1);
  await t("apply to PAUSED job refused", () => { state.job = job("PAUSED"); }, () => apply(), (r) => r.status === 400 && state.appCreates === 0);
  await t("apply to CLOSED job refused", () => { state.job = job("CLOSED"); }, () => apply(), (r) => r.status === 400);
  await t("apply at BLOCKED company refused", () => { state.job = job("ACTIVE", "BLOCKED"); }, () => apply(), (r) => r.status === 400 && state.appCreates === 0);
  await t("apply at PENDING company refused", () => { state.job = job("ACTIVE", "PENDING"); }, () => apply(), (r) => r.status === 400);
  // P2-13
  await t("experienced, no CTC anywhere = refused", () => { state.job = job("ACTIVE"); state.seeker = { id: "s1", experience: "3-5 years" }; }, () => apply(), (r) => r.status === 400 && /CTC/.test(r.json.error));
  await t("experienced, CTC in form = ok", null, () => apply({ currentSalary: 650000 }), (r) => r.status === 200);
  await t("experienced, CTC on profile = ok", () => { state.seeker = { id: "s1", experience: "5+ years", currentSalary: 900000 }; }, () => apply(), (r) => r.status === 200);
  await t("fresher, no CTC = ok", () => { state.seeker = { id: "s1", experience: "Fresher" }; }, () => apply(), (r) => r.status === 200);
  await t("no experience on profile, no CTC = ok", () => { state.seeker = { id: "s1" }; }, () => apply(), (r) => r.status === 200);
  // P2-16
  await t("public job list: live category counts, busiest first", () => {}, () => call("GET", "/api/jobs"), (r) => r.status === 200 && r.json.categories.map((c) => `${c.name}:${c.jobCount}`).join(",") === "Sales:2,Legal:1,IT:0");
  await t("public categories: live counts", null, () => call("GET", "/api/jobs/categories"), (r) => r.json.categories.find((c) => c.name === "IT").jobCount === 0);
  await t("admin categories: live counts", null, () => call("GET", "/api/admin/categories", { token: adminTok }), (r) => r.json.categories.find((c) => c.name === "Sales").jobCount === 2);
  // P2-18 / P2-20 / P2-21
  await t("reject writes audit entry + sends email", () => { state.audit.length = 0; }, () => call("POST", "/api/admin/companies/co1/reject", { token: adminTok, body: { reason: "GST mismatch" } }),
    (r) => r.status === 200 && state.audit.some((a) => a.action === "COMPANY_REJECTED" && a.reason === "GST mismatch" && a.adminId === "admin1") && state.emails.includes("sendCompanyRejectionEmail"));
  await t("rejection email switch OFF = no email", () => { state.settings = { notifications: { companyRejectionEmail: false } }; }, () => call("POST", "/api/admin/companies/co1/reject", { token: adminTok, body: { reason: "x" } }), (r) => r.status === 200 && !state.emails.includes("sendCompanyRejectionEmail"));
  await t("request info sends email + audit", () => { state.settings = { notifications: {} }; }, () => call("POST", "/api/admin/companies/co1/request-info", { token: adminTok, body: { message: "Upload GST certificate" } }),
    (r) => r.status === 200 && state.emails.includes("sendCompanyInfoRequestEmail") && state.audit.some((a) => a.action === "COMPANY_INFO_REQUESTED"));
  await t("block writes audit entry", null, () => call("POST", "/api/admin/companies/co1/block", { token: adminTok, body: { reason: "spam" } }), (r) => r.status === 200 && state.audit.some((a) => a.action === "COMPANY_BLOCKED"));
  await t("audit-log endpoint lists entries", null, () => call("GET", "/api/admin/audit-log?limit=10", { token: adminTok }), (r) => r.status === 200 && r.json.entries.length >= 3 && r.json.entries[0].adminEmail === "admin@x.com");
  await t("audit-log needs admin login", null, () => call("GET", "/api/admin/audit-log", { token: seekerTok }), (r) => r.status === 403);

  console.log(`\n${pass} passed, ${fail} failed`); server.close(); process.exit(fail ? 1 : 0);
});
