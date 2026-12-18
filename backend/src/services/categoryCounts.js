// Live job counts per category. The stored Category.jobCount only ever went up
// (it was incremented on job creation, never decremented), so public endpoints
// now report the number of currently ACTIVE jobs in each category instead.

async function withLiveJobCounts(prisma, categories) {
  try {
    const grouped = await prisma.job.groupBy({
      by: ["department"],
      where: { status: "ACTIVE", company: { status: { not: "BLOCKED" } } },
      _count: { _all: true }
    });
    const counts = new Map(grouped.map((g) => [g.department, g._count._all]));
    return categories.map((c) => ({ ...c, jobCount: counts.get(c.name) || 0 }));
  } catch (err) {
    console.error("⚠️ Live category counts failed, using stored counts:", err.message);
    return categories;
  }
}

// Same ordering the job list used before: most jobs first.
const byJobCountDesc = (a, b) => (b.jobCount || 0) - (a.jobCount || 0) || String(a.name).localeCompare(String(b.name));

module.exports = { withLiveJobCounts, byJobCountDesc };
