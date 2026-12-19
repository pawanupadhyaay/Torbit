// P3-03 optional paging. Usage: node tests/pagination_test.js <backend dir> [port]
const path = require("path");
const backend = path.resolve(process.argv[2] || path.join(__dirname, ".."));
process.env.NODE_ENV = "test"; process.env.JWT_SECRET = "test-secret"; process.env.PORT = process.argv[3] || "5111";
const req = (m) => require(require.resolve(m, { paths: [backend] }));
const jwt = req("jsonwebtoken");
const jobs = Array.from({ length: 45 }, (_, i) => ({ id: "j" + i, title: "Job " + i, status: "ACTIVE", department: "Sales", companyId: "c1", createdAt: new Date(2026, 0, 45 - i), company: { id: "c1", companyName: "Acme", status: "APPROVED" }, _count: { applications: 0 } }));
const apps = Array.from({ length: 30 }, (_, i) => ({ id: "a" + i, status: "APPLIED", jobId: "j1", job: { id: "j1", title: "Job 1", company: { companyName: "Acme" } }, seeker: { fullName: "S" + i, user: { email: i + "@x.com" } } }));
const window = (list, a) => (a && a.take !== undefined ? list.slice(a.skip || 0, (a.skip || 0) + a.take) : list);
let lastJobArgs = null; const jobCalls = [];
class P {
  constructor() {
    this.job = {
      findMany: async (a) => { lastJobArgs = a; jobCalls.push(a || {}); return window(jobs, a).map((j) => ({ ...j })); },
      count: async () => jobs.length,
      groupBy: async () => [],
    };
    this.application = { findMany: async (a) => window(apps, a), count: async () => apps.length };
    this.user = { findUnique: async ({ where }) => (where.id === "a1" ? { id: "a1", role: "ADMIN", adminRole: null } : null) };
    this.category = { findMany: async () => [] };
    for (const m of ["companyProfile", "seekerProfile", "jobAlert", "appSetting", "jobAlertSubscriber", "pushSubscription", "otpCode", "adminAuditLog"]) this[m] = new Proxy({}, { get: (t, k) => async () => (k === "findMany" || k === "groupBy" ? [] : k === "count" ? 0 : null) });
    this.$connect = async () => {}; this.$queryRaw = async () => 1;
  }
}
const pp = require.resolve("@prisma/client", { paths: [backend] });
require.cache[pp] = { id: pp, filename: pp, loaded: true, exports: { PrismaClient: P } };
const ep = path.join(backend, "src/services/emailService.js");
require.cache[ep] = { id: ep, filename: ep, loaded: true, exports: new Proxy({}, { get: () => async () => ({}) }) };
require(path.join(backend, "src/server.js"));
let pass = 0, fail = 0;
setTimeout(async () => {
  const base = `http://127.0.0.1:${process.env.PORT}`;
  const admin = jwt.sign({ id: "a1", role: "ADMIN", email: "admin@x.com" }, "test-secret");
  const get = async (p, t) => { const r = await fetch(base + p, { headers: t ? { Authorization: `Bearer ${t}` } : {} }); return { status: r.status, json: await r.json() }; };
  const t = (n, ok, x = "") => { ok ? pass++ : fail++; console.log(`${ok ? "PASS" : "FAIL"}  ${n}${ok ? "" : "  -> " + x}`); };
  let r = await get("/api/jobs");
  t("no paging asked: every job, no pagination block (as before)", r.status === 200 && r.json.jobs.length === 45 && !r.json.pagination && jobCalls.every((a) => a.take === undefined));
  jobCalls.length = 0;
  r = await get("/api/jobs?limit=20&page=2");
  t("page 2 of 20: right slice from the database", r.json.jobs.length === 20 && r.json.jobs[0].id === "j20" && jobCalls.some((a) => a.skip === 20 && a.take === 20), JSON.stringify({ n: r.json.jobs.length, first: r.json.jobs[0] && r.json.jobs[0].id }));
  t("totals reported", JSON.stringify(r.json.pagination) === JSON.stringify({ page: 2, limit: 20, total: 45, totalPages: 3 }), JSON.stringify(r.json.pagination));
  r = await get("/api/jobs?limit=20&page=3");
  t("last page holds the remainder", r.json.jobs.length === 5);
  r = await get("/api/jobs?limit=5000");
  t("limit capped at 100", r.json.pagination.limit === 100);
  r = await get("/api/jobs?limit=abc&page=-4");
  t("bad numbers fall back to page 1 of 20", r.json.pagination.page === 1 && r.json.pagination.limit === 20);
  r = await get("/api/admin/jobs", admin);
  t("admin jobs without paging: all", r.status === 200 && r.json.jobs.length === 45 && !r.json.pagination);
  r = await get("/api/admin/jobs?limit=10&page=5", admin);
  t("admin jobs paged", r.json.jobs.length === 5 && r.json.pagination.total === 45 && r.json.pagination.totalPages === 5, JSON.stringify(r.json.pagination));
  r = await get("/api/admin/applications", admin);
  t("admin applications without paging: all", r.status === 200 && r.json.applications.length === 30 && !r.json.pagination);
  r = await get("/api/admin/applications?limit=25&page=2", admin);
  t("admin applications paged", r.json.applications.length === 5 && r.json.pagination.total === 30, JSON.stringify(r.json.pagination));
  console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
}, 1500);
