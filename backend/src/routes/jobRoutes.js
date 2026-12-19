const express = require("express");
const router = express.Router();
const { prisma } = require("../services/db"); // one shared database client
const { authenticateToken, optionalAuth } = require("../middleware/authMiddleware");
const { readPaging, pageInfo } = require("../utils/pagination");
const settingsService = require("../services/settingsService");
const { dispatchJobAlertNotifications } = require("../services/jobAlertDispatcher");
const jobAlertSubscriberService = require("../services/jobAlertSubscriberService");
const { sendNewsletterJobAlertConfirmationEmail } = require("../services/emailService");
const pushNotificationService = require("../services/pushNotificationService");
const { withLiveJobCounts, byJobCountDesc } = require("../services/categoryCounts");
const { adminCanModerateJobs } = require("../services/adminAccess");

const JOB_STATUSES = new Set(["ACTIVE", "CLOSED", "PAUSED", "DRAFT", "EXPIRED"]);

// Only the recruiter who owns the job's company, or an admin whose role covers jobs
// (Super Admin / Job Moderation), may change a job.
async function canManageJob(user, job) {
  if (!user) return false;
  if (user.role === "ADMIN") return adminCanModerateJobs(prisma, user);
  return user.role === "RECRUITER" && job?.company?.userId === user.id;
}

// POST subscribe to job alerts (Alias for public dashboard subscribers)
router.post("/subscribe-alerts", async (req, res) => {
  try {
    const { email, name, source } = req.body;
    if (!email || typeof email !== "string" || !email.trim()) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }

    const result = await jobAlertSubscriberService.subscribe(email, {
      name: name || "",
      source: source || "common_dashboard"
    });

    if (!result.success) {
      return res.status(400).json({ error: result.error || "Subscription failed." });
    }

    if (result.isNew) {
      sendNewsletterJobAlertConfirmationEmail({
        email: email.trim().toLowerCase(),
        recipientName: name || "Job Seeker"
      }).catch((err) => {
        console.error("⚠️ [JobRoutes] Error sending subscription welcome email:", err.message);
      });
    }

    res.json({
      success: true,
      message: result.message,
      isNew: result.isNew,
      subscriber: result.subscriber
    });
  } catch (err) {
    console.error("Error in /subscribe-alerts:", err);
    res.status(500).json({ error: "Failed to process job alert subscription." });
  }
});

// GET all jobs
router.get("/", async (req, res) => {
  try {
    const { q, category, location, jobType, featured, company } = req.query;

    // Check if admin has enabled showing closed jobs on public live portal
    const platformSettings = settingsService.getSettings();
    const showClosed = Boolean(platformSettings.showClosedJobsOnPortal);

    const where = showClosed
      ? { status: { in: ["ACTIVE", "CLOSED"] } }
      : { status: "ACTIVE" };
    // Jobs of companies blocked by an administrator are not shown publicly.
    where.AND = [{ company: { status: { not: "BLOCKED" } } }];

    if (q) {
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { department: { contains: q, mode: "insensitive" } },
        { company: { companyName: { contains: q, mode: "insensitive" } } }
      ];
    }
    if (category && category !== "All Categories") where.department = category;
    if (location && location !== "All Locations") where.location = { contains: location, mode: "insensitive" };
    if (jobType && jobType !== "All Job Types") where.jobType = jobType;
    if (featured === "true") where.isFeatured = true;
    if (company && company !== "All Companies") {
      where.AND.push({ company: { companyName: { contains: company.trim(), mode: "insensitive" } } });
    }

    // Optional paging (?limit=&page=). Without it, every job is returned as before.
    const paging = readPaging(req.query);
    const pageInDb = paging && !showClosed; // with closed jobs shown, the order is rebuilt below, so page afterwards
    const [rawJobs, totalInDb] = await Promise.all([
      prisma.job.findMany({
        where,
        include: {
          company: { select: { id: true, companyName: true, industry: true, logoUrl: true, hqLocation: true, status: true } },
          _count: { select: { applications: true } }
        },
        orderBy: { createdAt: "desc" },
        ...(pageInDb ? { skip: paging.skip, take: paging.take } : {})
      }),
      pageInDb ? prisma.job.count({ where }) : Promise.resolve(null)
    ]);

    // If closed jobs are shown, guarantee that ALL ACTIVE jobs appear first and ALL CLOSED jobs appear at the very bottom
    let jobs = rawJobs;
    if (showClosed) {
      const activeJobs = rawJobs.filter(j => j.status === "ACTIVE");
      const closedJobs = rawJobs.filter(j => j.status === "CLOSED");
      const otherJobs = rawJobs.filter(j => j.status !== "ACTIVE" && j.status !== "CLOSED");
      jobs = [...activeJobs, ...otherJobs, ...closedJobs];
    } else {
      jobs = rawJobs.filter(j => j.status === "ACTIVE");
    }

    // Enrich jobs with logo from specialJobCompanies if company logoUrl is missing
    const specialList = Array.isArray(platformSettings.specialJobCompanies) ? platformSettings.specialJobCompanies : [];
    const specialMap = new Map();
    specialList.forEach(c => {
      const name = (typeof c === 'string' ? c : c?.name || '').trim().toLowerCase();
      const url = typeof c === 'object' ? c.logoUrl : '';
      if (name && url) specialMap.set(name, url);
    });

    jobs = jobs.map(job => {
      if (job.company && !job.company.logoUrl) {
        const cName = (job.company.companyName || '').trim().toLowerCase();
        if (specialMap.has(cName)) {
          return {
            ...job,
            company: {
              ...job.company,
              logoUrl: specialMap.get(cName)
            }
          };
        }
      }
      return job;
    });

    const storedCategories = await prisma.category.findMany({ orderBy: { name: "asc" } });
    const categories = (await withLiveJobCounts(prisma, storedCategories)).sort(byJobCountDesc);

    let pagination;
    if (paging) {
      const total = pageInDb ? totalInDb : jobs.length;
      if (!pageInDb) jobs = jobs.slice(paging.skip, paging.skip + paging.take);
      pagination = pageInfo(paging, total);
    }

    res.json({ jobs, categories, showClosedJobsOnPortal: showClosed, ...(pagination ? { pagination } : {}) });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch jobs" });
  }
});

// GET all categories
router.get("/categories", async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: "asc" }
    });
    res.json({ categories: await withLiveJobCounts(prisma, categories) });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch categories" });
  }
});

// POST Create Job
router.post("/", authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== "RECRUITER") {
      return res.status(403).json({ error: "Only recruiters can post jobs." });
    }

    const company = await prisma.companyProfile.findUnique({ where: { userId: req.user.id } });
    if (!company) return res.status(404).json({ error: "Company profile not found." });
    if (company.status !== "APPROVED") {
      return res.status(403).json({ error: "Company account is under verification. Job creation is locked." });
    }

    const {
      title,
      department,
      customDepartment,
      jobType,
      workMode,
      location,
      expMin,
      expMax,
      salaryMin,
      salaryMax,
      hideSalary,
      description,
      skills,
      openings,
      customQuestions
    } = req.body;

    let parsedQuestions = null;
    if (customQuestions) {
      parsedQuestions = typeof customQuestions === "string" ? JSON.parse(customQuestions) : customQuestions;
    }

    const job = await prisma.job.create({
      data: {
        companyId: company.id,
        title,
        department,
        customDepartment: department === "Others" ? customDepartment : null,
        jobType,
        workMode,
        location,
        expMin: Number(expMin) || 0,
        expMax: Number(expMax) || 5,
        salaryMin: salaryMin ? Number(salaryMin) : null,
        salaryMax: salaryMax ? Number(salaryMax) : null,
        hideSalary: Boolean(hideSalary),
        description,
        skills: typeof skills === "string" ? skills : JSON.stringify(skills || []),
        openings: Number(openings) || 1,
        customQuestions: parsedQuestions,
        status: "ACTIVE"
      }
    });

    await prisma.category.updateMany({ where: { name: department }, data: { jobCount: { increment: 1 } } });

    // Asynchronously dispatch instant email notifications to candidates with matching job alerts
    dispatchJobAlertNotifications(job, company.companyName).catch((err) => {
      console.error("⚠️ Error dispatching job alert notifications:", err.message);
    });

    // Asynchronously dispatch instant mobile push notification to admins
    pushNotificationService.sendToAdmins({
      title: "💼 New Job Posted!",
      body: `${company.companyName} posted "${job.title}" (${job.location})`,
      url: "/admin/dashboard?tab=jobs",
      icon: "/logo.png"
    }).catch(() => {});

    res.json({ success: true, job });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to post job" });
  }
});

// GET recruiter's own job listings
router.get("/my/listings", authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== "RECRUITER" && req.user.role !== "ADMIN") {
      return res.status(403).json({ error: "Unauthorized" });
    }

    const company = await prisma.companyProfile.findUnique({ where: { userId: req.user.id } });
    if (!company) return res.json({ jobs: [] });

    const jobs = await prisma.job.findMany({
      where: { companyId: company.id },
      include: {
        company: { select: { companyName: true, status: true } },
        _count: { select: { applications: true } },
        applications: {
          select: { id: true, status: true }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    res.json({ jobs });
  } catch (err) {
    console.error("Error fetching recruiter jobs:", err);
    res.status(500).json({ error: "Failed to fetch company jobs" });
  }
});

// GET single job
router.get("/:id", optionalAuth, async (req, res) => {
  try {
    const job = await prisma.job.findUnique({
      where: { id: req.params.id },
      // Public endpoint: only the company fields the job list also shows (no GSTIN, phone or email).
      include: {
        company: { select: { id: true, companyName: true, industry: true, logoUrl: true, hqLocation: true, status: true } },
        _count: { select: { applications: true } }
      }
    });
    if (!job) return res.status(404).json({ error: "Job not found" });
    // A blocked company's jobs are hidden from the public; admins and the company itself still see them.
    if (job.company?.status === "BLOCKED" && req.user?.role !== "ADMIN") {
      const own = req.user?.role === "RECRUITER" && await prisma.companyProfile.findFirst({ where: { id: job.companyId, userId: req.user.id }, select: { id: true } });
      if (!own) return res.status(404).json({ error: "Job not found" });
    }
    res.json({ job });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch job" });
  }
});

// PUT /:id (Update Job Details)
router.put("/:id", authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== "RECRUITER" && req.user.role !== "ADMIN") {
      return res.status(403).json({ error: "Unauthorized" });
    }

    const job = await prisma.job.findUnique({
      where: { id: req.params.id },
      include: { company: true }
    });
    if (!job) return res.status(404).json({ error: "Job not found" });

    // Ensure only the company owner or an admin whose role covers jobs can edit
    if (!(await canManageJob(req.user, job))) {
      return res.status(403).json({ error: "You can only edit your own jobs." });
    }

    const {
      title,
      department,
      customDepartment,
      jobType,
      workMode,
      location,
      expMin,
      expMax,
      salaryMin,
      salaryMax,
      hideSalary,
      description,
      skills,
      openings,
      customQuestions,
      status
    } = req.body;

    const data = {};
    if (title !== undefined) data.title = title.trim();
    if (department !== undefined) data.department = department;
    if (customDepartment !== undefined) data.customDepartment = customDepartment;
    if (jobType !== undefined) data.jobType = jobType;
    if (workMode !== undefined) data.workMode = workMode;
    if (location !== undefined) data.location = location.trim();
    if (expMin !== undefined) data.expMin = Number(expMin) || 0;
    if (expMax !== undefined) data.expMax = Number(expMax) || 5;
    if (salaryMin !== undefined) data.salaryMin = salaryMin ? Number(salaryMin) : null;
    if (salaryMax !== undefined) data.salaryMax = salaryMax ? Number(salaryMax) : null;
    if (hideSalary !== undefined) data.hideSalary = Boolean(hideSalary);
    if (description !== undefined) data.description = description.trim();
    if (skills !== undefined) data.skills = typeof skills === "string" ? skills : JSON.stringify(skills || []);
    if (openings !== undefined) data.openings = Number(openings) || 1;
    if (customQuestions !== undefined) {
      data.customQuestions = customQuestions ? (typeof customQuestions === "string" ? JSON.parse(customQuestions) : customQuestions) : null;
    }
    if (status !== undefined) {
      // An unchanged status is always accepted, so older jobs with legacy values stay editable.
      if (status !== job.status && !JOB_STATUSES.has(status)) return res.status(400).json({ error: "Invalid job status." });
      data.status = status;
    }

    const updated = await prisma.job.update({
      where: { id: req.params.id },
      data
    });

    res.json({ success: true, job: updated });
  } catch (err) {
    console.error("Error updating job:", err);
    res.status(500).json({ error: err.message || "Failed to update job" });
  }
});

// PATCH /:id/status (Toggle Active / Closed / Paused)
router.patch("/:id/status", authenticateToken, async (req, res) => {
  try {
    const { status } = req.body;
    const job = await prisma.job.findUnique({
      where: { id: req.params.id },
      include: { company: true }
    });
    if (!job) return res.status(404).json({ error: "Job not found" });

    if (!(await canManageJob(req.user, job))) {
      return res.status(403).json({ error: "You can only update your own jobs." });
    }

    const nextStatus = status || "ACTIVE";
    if (nextStatus !== job.status && !JOB_STATUSES.has(nextStatus)) {
      return res.status(400).json({ error: "Invalid job status." });
    }

    const updated = await prisma.job.update({
      where: { id: req.params.id },
      data: { status: nextStatus }
    });

    res.json({ success: true, job: updated });
  } catch (err) {
    res.status(500).json({ error: "Failed to update job status" });
  }
});

// DELETE /:id (Delete Job Posting)
router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    const job = await prisma.job.findUnique({
      where: { id: req.params.id },
      include: { company: true }
    });
    if (!job) return res.status(404).json({ error: "Job not found" });

    if (!(await canManageJob(req.user, job))) {
      return res.status(403).json({ error: "You can only delete your own jobs." });
    }

    await prisma.job.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: "Job deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete job" });
  }
});

module.exports = router;