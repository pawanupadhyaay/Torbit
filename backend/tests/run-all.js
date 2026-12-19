// Runs every backend test suite in turn: `npm test` (from backend/).
// Each suite starts the real server on its own port with an in-memory stand-in for the
// database and a fake email sender, so nothing real is touched or sent.
// Data files the suites write to (backend/data, backend/uploads) are restored after each suite.
const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const backend = path.join(__dirname, "..");
const suites = [
  ["p0_test.js"], ["round1_test.js"], ["p2a_test.js"], ["p2b_test.js"], ["p217_test.js"],
  ["email_test.js"], ["upload_test.js"],
  ["round2_test.js", "db", "5191"], ["round2_test.js", "missing", "5192"],
  ["round2b_test.js", "5193"],
  ["rename_test.js", "db", "5195"], ["rename_test.js", "missing", "5196"],
  ["pagination_test.js", "5197"],
];

// Snapshot files the suites may change
const dataDir = path.join(backend, "data");
const snapshot = new Map();
if (fs.existsSync(dataDir)) for (const f of fs.readdirSync(dataDir)) {
  const p = path.join(dataDir, f);
  if (fs.statSync(p).isFile()) snapshot.set(p, fs.readFileSync(p));
}
const uploadsDir = path.join(backend, "uploads");
const uploadsExisted = new Set(fs.existsSync(uploadsDir) ? fs.readdirSync(uploadsDir) : []);

function restoreFiles() {
  for (const [p, buf] of snapshot) fs.writeFileSync(p, buf);
  if (fs.existsSync(dataDir)) for (const f of fs.readdirSync(dataDir)) {
    const p = path.join(dataDir, f);
    if (!snapshot.has(p) && fs.statSync(p).isFile()) fs.unlinkSync(p);
  }
  if (fs.existsSync(uploadsDir)) for (const d of fs.readdirSync(uploadsDir)) {
    if (!uploadsExisted.has(d)) fs.rmSync(path.join(uploadsDir, d), { recursive: true, force: true });
  }
}

let passed = 0, failed = 0, broken = [];
try {
  for (const [file, ...args] of suites) {
    const label = [file, ...args.filter((a) => !/^\d+$/.test(a))].join(" ");
    const r = spawnSync(process.execPath, [path.join(__dirname, file), backend, ...args], { encoding: "utf8", timeout: 150000, env: { ...process.env, NODE_ENV: "test" } });
    restoreFiles(); // each suite starts from the same files
    const out = `${r.stdout || ""}\n${r.stderr || ""}`;
    const p = (out.match(/^PASS/gm) || []).length;
    const f = (out.match(/^FAIL/gm) || []).length;
    passed += p; failed += f;
    // Judge by the suite's own summary line ("N passed, 0 failed"): on Windows, Node can crash
    // while exiting after network tests (status 3221226505) even though every check passed.
    const summary = out.match(/^(?:\[\w+\] )?(\d+) passed, (\d+) failed/m);
    const ok = !!summary && summary[2] === "0" && f === 0 && p > 0 && (r.status === 0 || r.status === 3221226505);
    if (!ok) broken.push(label);
    console.log(`${ok ? "ok  " : "FAIL"}  ${label.padEnd(28)} ${p} passed${f ? `, ${f} failed` : ""}`);
    if (!ok) console.log(out.split("\n").filter((l) => /^FAIL|Error|error/.test(l)).slice(0, 15).join("\n"));
  }
} finally {
  restoreFiles();
}
console.log(`\n${passed} checks passed, ${failed} failed${broken.length ? ` — problems in: ${broken.join(", ")}` : ""}`);
process.exit(broken.length ? 1 : 0);
