// P1-09 rename tests. Usage: node rename_test.js <backend dir> <db|missing> [port]
const path = require("path");
const backend = path.resolve(process.argv[2]); const MODE = process.argv[3] || "db";
process.env.NODE_ENV = "test"; process.env.JWT_SECRET = "test-secret"; process.env.PORT = process.argv[4] || "5101";
const req = (m) => require(require.resolve(m, { paths: [backend] }));
const jwt = req("jsonwebtoken");
const companies = {
  r1: { id: "c1", userId: "r1", companyName: "Acme Realty", status: "APPROVED", phone: "1", hqLocation: "Noida", industry: "RE" },
  r2: { id: "c2", userId: "r2", companyName: "Newco", status: "PENDING", phone: "1", hqLocation: "Noida", industry: "RE" },
};
const admins = { a1: null, a2: "APPROVALS", a3: "JOBS" };
const settings = new Map(); const audit = [];
const missing = () => { const e = new Error("The table `public.AppSetting` does not exist in the current database."); e.code = "P2021"; throw e; };
class P {
  constructor() {
    this.user = { findUnique: async ({ where }) => {
      if (where.id in admins) return { id: where.id, role: "ADMIN", adminRole: admins[where.id] };
      const c = companies[where.id]; return c ? { id: where.id, email: where.id + "@x.com", role: "RECRUITER", companyProfile: { ...c } } : null; } };
    this.companyProfile = {
      upsert: async ({ where, update }) => { const c = companies[where.userId]; Object.assign(c, update); return { ...c }; },
      update: async ({ where, data }) => { const c = Object.values(companies).find((x) => x.id === where.id); Object.assign(c, data); return { ...c }; },
      findUnique: async () => null, count: async () => 0, findFirst: async () => null,
    };
    this.appSetting = MODE === "missing" ? new Proxy({}, { get: () => async () => missing() }) : {
      upsert: async ({ where, update, create }) => { settings.set(where.key, settings.has(where.key) ? update.value : create.value); return {}; },
      findUnique: async ({ where }) => (settings.has(where.key) ? { key: where.key, value: settings.get(where.key) } : null),
      findMany: async ({ where }) => [...settings].filter(([k]) => k.startsWith(where.key.startsWith)).map(([key, value]) => ({ key, value })),
      deleteMany: async ({ where }) => ({ count: settings.delete(where.key) ? 1 : 0 }),
      create: async () => ({}),
    };
    this.adminAuditLog = { create: async ({ data }) => { audit.push(data); return {}; } };
    this.pushSubscription = { findMany: async () => [] };
    for (const m of ["job", "category", "seekerProfile", "application", "jobAlert", "jobAlertSubscriber", "otpCode"]) this[m] = new Proxy({}, { get: (t, k) => async () => (k === "findMany" || k === "groupBy" ? [] : k === "count" ? 0 : null) });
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
  const tok = (id, role) => jwt.sign({ id, role, email: id + "@x.com" }, "test-secret");
  const call = async (m, p, body, t) => { const r = await fetch(base + p, { method: m, headers: { "Content-Type": "application/json", Authorization: `Bearer ${t}` }, body: body ? JSON.stringify(body) : undefined }); let j = null; try { j = await r.json(); } catch {} return { status: r.status, json: j }; };
  const t = (n, ok, x = "") => { ok ? pass++ : fail++; console.log(`${ok ? "PASS" : "FAIL"}  [${MODE}] ${n}${ok ? "" : "  -> " + x}`); };
  const R1 = tok("r1", "RECRUITER"), R2 = tok("r2", "RECRUITER"), SUP = tok("a1", "ADMIN"), APP = tok("a2", "ADMIN"), JOB = tok("a3", "ADMIN");
  if (MODE === "missing") {
    let r = await call("PUT", "/api/auth/company-profile", { companyName: "Totally Different", phone: "2" }, R1);
    t("without the table, rename applies directly as before", r.status === 200 && companies.r1.companyName === "Totally Different" && !r.json.pendingCompanyName, JSON.stringify(r.json));
    r = await call("GET", "/api/admin/rename-requests", null, SUP);
    t("admin list is empty, not an error", r.status === 200 && Array.isArray(r.json.requests) && r.json.requests.length === 0);
  } else {
    let r = await call("PUT", "/api/auth/company-profile", { companyName: "DLF Limited", phone: "999", hqLocation: "Gurugram" }, R1);
    t("approved company: new name held, other fields saved", r.status === 200 && companies.r1.companyName === "Acme Realty" && companies.r1.phone === "999" && companies.r1.hqLocation === "Gurugram" && r.json.pendingCompanyName === "DLF Limited" && /approves/.test(r.json.notice), JSON.stringify(r.json));
    r = await call("PUT", "/api/auth/company-profile", { companyName: "Acme Realty", phone: "999" }, R1);
    t("saving again with the old name cancels the request", r.status === 200 && !r.json.pendingCompanyName && !settings.has("renameRequest:c1"));
    r = await call("PUT", "/api/auth/company-profile", { companyName: "  acme   REALTY " }, R1);
    t("case/space-only change of an approved name applies directly", companies.r1.companyName === "acme   REALTY".trim() || companies.r1.companyName === "acme   REALTY", companies.r1.companyName);
    companies.r1.companyName = "Acme Realty";
    r = await call("PUT", "/api/auth/company-profile", { companyName: "" }, R1);
    t("blank name is ignored", companies.r1.companyName === "Acme Realty");
    r = await call("PUT", "/api/auth/company-profile", { companyName: "Newco Builders" }, R2);
    t("company still under review: rename applies directly", companies.r2.companyName === "Newco Builders" && !r.json.pendingCompanyName);
    await call("PUT", "/api/auth/company-profile", { companyName: "Acme Homes" }, R1);
    r = await call("PUT", "/api/auth/company-profile", { phone: "111" }, R1);
    t("later saves still report the pending name", r.json.pendingCompanyName === "Acme Homes", JSON.stringify(r.json));
    r = await call("GET", "/api/admin/rename-requests", null, JOB);
    t("any admin can see requests", r.status === 200 && r.json.requests.length === 1 && r.json.requests[0].to === "Acme Homes" && r.json.requests[0].from === "Acme Realty");
    r = await call("POST", "/api/admin/companies/c1/rename/approve", null, JOB);
    t("Job Moderation admin can't decide", r.status === 403 && companies.r1.companyName === "Acme Realty");
    r = await call("POST", "/api/admin/companies/c1/rename/approve", null, APP);
    t("Approvals admin approves: new name live", r.status === 200 && companies.r1.companyName === "Acme Homes" && !settings.has("renameRequest:c1"));
    t("approval is in the activity log", audit.some((a) => a.action === "COMPANY_RENAME_APPROVED" && /Acme Realty/.test(a.reason || "")), JSON.stringify(audit.slice(-1)));
    await call("PUT", "/api/auth/company-profile", { companyName: "Fake Brand" }, R1);
    r = await call("POST", "/api/admin/companies/c1/rename/reject", null, SUP);
    t("Super admin rejects: approved name stays", r.status === 200 && companies.r1.companyName === "Acme Homes" && !settings.has("renameRequest:c1"));
    r = await call("POST", "/api/admin/companies/c1/rename/reject", null, SUP);
    t("deciding twice gives 404", r.status === 404);
  }
  console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
}, 1500);
