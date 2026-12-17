const express = require("express");
const router = express.Router();
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const { authenticateToken } = require("../middleware/authMiddleware");
const { cleanUrl } = require("../utils/sanitize");
const { adminCanModerateJobs } = require("../services/adminAccess");
const { sendCompanyNewApplicantEmail, sendApplicantStatusUpdateEmail } = require("../services/emailService");

// POST Apply to Job
router.post("/", authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== "JOB_SEEKER") {
      return res.status(403).json({ error: "Only job seekers can apply for jobs." });
    }

    const seeker = await prisma.seekerProfile.findUnique({ where: { userId: req.user.id } });
    if (!seeker) return res.status(404).json({ error: "Seeker profile not found" });

    const {
      jobId,
      resumeUrl,
      resumeOriginalName,
      currentSalary,
      expectedSalary,
      noticePeriod,
      coverLetter,
      portfolioUrl,
      customAnswers
    } = req.body;

    if (resumeUrl && !cleanUrl(resumeUrl)) {
      return res.status(400).json({ error: "Invalid resume link. Please upload your resume again." });
    }

    const job = await prisma.job.findUnique({ 
      where: { id: jobId },
      include: { company: { include: { user: true } } }
    });
    if (!job) return res.status(404).json({ error: "Job listing not found" });

    // Only open jobs at verified companies accept applications (paused, draft, closed or
    // jobs of blocked / not-yet-approved companies do not).
    if (job.status !== "ACTIVE") {
      return res.status(400).json({ error: "This job listing is not accepting applications right now." });
    }
    if (job.company && job.company.status && job.company.status !== "APPROVED") {
      return res.status(400).json({ error: "This employer is not accepting applications right now." });
    }

    // Current CTC is mandatory for experienced candidates (freshers may leave it empty).
    const isExperienced = !!seeker.experience && !/fresher/i.test(seeker.experience);
    const hasCurrentCtc = Number(currentSalary) > 0 || Number(seeker.currentSalary) > 0;
    if (isExperienced && !hasCurrentCtc) {
      return res.status(400).json({ error: "Please enter your current CTC (mandatory for experienced candidates)." });
    }

    const existing = await prisma.application.findFirst({ where: { jobId, seekerId: seeker.id } });
    if (existing) return res.status(400).json({ error: "You have already applied for this job." });

    // Validate mandatory screener questions if defined
    let parsedAnswers = null;
    if (customAnswers) {
      parsedAnswers = typeof customAnswers === "string" ? JSON.parse(customAnswers) : customAnswers;
    }

    if (job.customQuestions && Array.isArray(job.customQuestions)) {
      for (const q of job.customQuestions) {
        if (q.required) {
          const matchingAns = Array.isArray(parsedAnswers)
            ? parsedAnswers.find(a => a.questionId === q.id || a.question === q.question)
            : parsedAnswers?.[q.id] || parsedAnswers?.[q.question];

          const ansVal = matchingAns && typeof matchingAns === "object" ? matchingAns.answer : matchingAns;
          if (ansVal === undefined || ansVal === null || (typeof ansVal === "string" && !ansVal.trim()) || (Array.isArray(ansVal) && ansVal.length === 0)) {
            return res.status(400).json({ error: `Please answer the mandatory question: "${q.question || q.label}"` });
          }
        }
      }
    }

    const application = await prisma.application.create({
      data: {
        jobId,
        seekerId: seeker.id,
        resumeUrl,
        resumeOriginalName: resumeOriginalName || "Resume.pdf",
        currentSalary: currentSalary ? Number(currentSalary) : null,
        expectedSalary: expectedSalary ? Number(expectedSalary) : null,
        noticePeriod: noticePeriod || "Immediate",
        coverLetter: coverLetter || "",
        portfolioUrl: cleanUrl(portfolioUrl) || "",
        customAnswers: parsedAnswers,
        status: "APPLIED"
      }
    });

    // Send instant notification email to the hiring company
    const companyEmail = job.company?.workEmail || job.company?.user?.email;
    if (companyEmail) {
      sendCompanyNewApplicantEmail({
        companyEmail,
        companyName: job.company?.companyName || "Hiring Team",
        jobTitle: job.title,
        applicantName: seeker.fullName || "Candidate",
        applicantEmail: req.user.email,
        applicantPhone: seeker.phone || "",
        noticePeriod: noticePeriod || "Immediate",
        expectedSalary: expectedSalary ? Number(expectedSalary) : null,
        resumeUrl
      }).catch((mailErr) => {
        console.error("⚠️ Error sending new applicant notification email to company:", mailErr.message);
      });
    }

    res.json({ success: true, message: "Application submitted successfully!", application });
  } catch (err) {
    // Database rule: one application per candidate per job (e.g. a double click).
    if (err && err.code === "P2002") {
      return res.status(400).json({ error: "You have already applied for this job." });
    }
    console.error(err);
    res.status(500).json({ error: "Failed to submit application" });
  }
});

// GET applications
router.get("/", authenticateToken, async (req, res) => {
  try {
    if (req.user.role === "JOB_SEEKER") {
      const seeker = await prisma.seekerProfile.findUnique({ where: { userId: req.user.id } });
      if (!seeker) return res.json({ applications: [] });

      const applications = await prisma.application.findMany({
        where: { seekerId: seeker.id },
        include: { job: { include: { company: true } } },
        orderBy: { createdAt: "desc" }
      });
      return res.json({ applications });
    }

    if (req.user.role === "RECRUITER") {
      const company = await prisma.companyProfile.findUnique({ where: { userId: req.user.id } });
      if (!company) return res.json({ applications: [] });

      const applications = await prisma.application.findMany({
        where: { job: { companyId: company.id } },
        include: { seeker: true, job: true },
        orderBy: { createdAt: "desc" }
      });
      return res.json({ applications });
    }

    if (req.user.role === "ADMIN") {
      const { jobId } = req.query;
      const where = jobId ? { jobId } : {};
      const applications = await prisma.application.findMany({
        where,
        include: {
          seeker: true,
          job: { include: { company: true } }
        },
        orderBy: { createdAt: "desc" }
      });
      return res.json({ applications });
    }

    res.json({ applications: [] });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch applications" });
  }
});

const APPLICATION_STATUSES = new Set([
  "APPLIED", "UNDER_REVIEW", "IN_REVIEW", "SHORTLISTED", "INTERVIEW_SCHEDULED",
  "SELECTED", "HIRED", "ACCEPTED", "REJECTED", "DECLINED"
]);

// PATCH status (Supports both body.applicationId and param /:id)
// Only the recruiter who owns the job's company, or an admin, may change an application.
const handleStatusUpdate = async (req, res) => {
  try {
    const applicationId = req.params.id || req.body.applicationId;
    const { status } = req.body;

    if (!applicationId || !status) {
      return res.status(400).json({ error: "Missing applicationId or status" });
    }
    if (req.user.role !== "RECRUITER" && req.user.role !== "ADMIN") {
      return res.status(403).json({ error: "Only the hiring company can update application status." });
    }
    if (req.user.role === "ADMIN" && !(await adminCanModerateJobs(prisma, req.user))) {
      return res.status(403).json({ error: "Your admin role does not allow changing application status." });
    }

    const existing = await prisma.application.findUnique({
      where: { id: applicationId },
      include: { job: { include: { company: { select: { userId: true } } } } }
    });
    if (!existing) return res.status(404).json({ error: "Application not found" });
    if (req.user.role === "RECRUITER" && existing.job?.company?.userId !== req.user.id) {
      return res.status(403).json({ error: "You can only update applications for your own jobs." });
    }
    // An unchanged status is always accepted, so legacy values never block a save.
    if (status !== existing.status && !APPLICATION_STATUSES.has(status)) {
      return res.status(400).json({ error: "Invalid application status." });
    }

    const updated = await prisma.application.update({
      where: { id: applicationId },
      data: { status },
      include: {
        seeker: true,
        job: { include: { company: true } }
      }
    });

    // Seeker's login email (looked up separately so the user record never goes into the response)
    const seekerUser = updated.seeker?.userId
      ? await prisma.user.findUnique({ where: { id: updated.seeker.userId }, select: { email: true } })
      : null;

    // Send instant status update notification email to Job Seeker
    const seekerEmail = seekerUser?.email;
    if (seekerEmail) {
      sendApplicantStatusUpdateEmail({
        seekerEmail,
        seekerName: updated.seeker?.fullName || "Job Seeker",
        jobTitle: updated.job?.title || "Job Application",
        companyName: updated.job?.company?.companyName || "Hiring Enterprise",
        newStatus: status
      }).catch((mailErr) => {
        console.error("⚠️ Error sending status update email to job seeker:", mailErr.message);
      });
    }

    res.json({ success: true, application: updated });
  } catch (err) {
    console.error("Error updating application status:", err);
    res.status(500).json({ error: err.message || "Failed to update status" });
  }
};

router.patch("/", authenticateToken, handleStatusUpdate);
router.patch("/:id", authenticateToken, handleStatusUpdate);
router.patch("/:id/status", authenticateToken, handleStatusUpdate);

module.exports = router;