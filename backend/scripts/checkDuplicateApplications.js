/**
 * Run BEFORE `npx prisma db push` for the "one application per candidate per job" rule.
 * Lists candidates who applied to the same job more than once. If any are listed, the
 * database update will refuse to add the rule until the extra rows are removed.
 *
 *   node scripts/checkDuplicateApplications.js            # report only (changes nothing)
 *   node scripts/checkDuplicateApplications.js --fix      # keep the newest application of each pair, delete the older ones
 */
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

(async () => {
  const groups = await prisma.$queryRaw`
    SELECT "jobId", "seekerId", COUNT(*)::int AS count
    FROM "Application" GROUP BY "jobId", "seekerId" HAVING COUNT(*) > 1`;
  if (!groups.length) {
    console.log("No duplicate applications. Safe to run: npx prisma db push");
    return;
  }
  console.log(`${groups.length} candidate/job pair(s) have more than one application:`);
  for (const g of groups) console.log(`  job ${g.jobId}  seeker ${g.seekerId}  x${g.count}`);
  if (!process.argv.includes("--fix")) {
    console.log("\nNothing changed. Re-run with --fix to keep the newest application of each pair.");
    return;
  }
  let removed = 0;
  for (const g of groups) {
    const apps = await prisma.application.findMany({ where: { jobId: g.jobId, seekerId: g.seekerId }, orderBy: { createdAt: "desc" } });
    const extra = apps.slice(1).map((a) => a.id);
    await prisma.application.deleteMany({ where: { id: { in: extra } } });
    removed += extra.length;
  }
  console.log(`Removed ${removed} older duplicate application(s). Now run: npx prisma db push`);
})()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
