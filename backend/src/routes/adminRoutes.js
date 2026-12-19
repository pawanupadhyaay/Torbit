const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const { prisma } = require("../services/db"); // one shared database client
const { authenticateToken, requireRole } = require("../middleware/authMiddleware");
const { sendCompanyApprovalEmail, sendCompanyRejectionEmail, sendNewJobAlertMatchEmail, sendApplicantStatusUpdateEmail, sendCompanyInfoRequestEmail, sendAdminInviteEmail } = require("../services/emailService");
const settingsService = require("../services/settingsService");
const { cleanUrl } = require("../utils/sanitize");
const { dispatchJobAlertNotifications } = require("../services/jobAlertDispatcher");
const { logAdminAction } = require("../services/auditLog");
const { ROLES, effectiveRole, adminAccess } = require("../services/adminAccess");
const crypto = require("crypto");
const accountStatus = require("../services/accountStatus");
const companyRename = require("../services/companyRenameService");
const { readPaging, pageInfo } = require("../utils/pagination");

// A hard-to-guess temporary password, e.g. "Torbit-k7Rm2qXw9P" (no easily confused characters).
function generateTempPassword() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  let out = "";
  for (let i = 0; i < 10; i++) out += alphabet[crypto.randomInt(alphabet.length)];
  return `Torbit-${out}`;
}
const { withLiveJobCounts } = require("../services/categoryCounts");

// Helper to check if a job is a Special Job created from Admin Console
function isSpecialJobListing(job) {
  if (!job) return false;
  try {
    const settings = settingsService.getSettings();
    const specialIds = Array.isArray(settings?.specialJobIds) ? settings.specialJobIds : [];
    if (job.id && specialIds.includes(job.id)) return true;

    const company = job.company;
    if (company) {
      const email = (company.workEmail || '').toLowerCase();
      if (email.includes('torbit-partner.com') || email.startsWith('special.')) return true;
      const gst = (company.gstNumber || '').toUpperCase();
      if (gst.startsWith('GST-SPECIAL-')) return true;
    }
  } catch (err) {
    console.error("⚠️ Error evaluating isSpecialJobListing:", err.message);
  }
  return false;
}

// Every admin route requires a valid ADMIN token.
router.use(authenticateToken, requireRole(["ADMIN"]));
// Admin roles (P2-17): removed admins are refused; each role may only make the changes it covers.
router.use(adminAccess(prisma));

// The signed-in admin's own role (used by the console to show what they can do).
router.get("/me", async (req, res) => {
  try {
    const me = await prisma.user.findUnique({ where: { id: req.user.id }, select: { id: true, email: true, adminName: true } });
    res.json({
      admin: {
        id: me?.id,
        email: me?.email,
        name: me?.adminName || "",
        role: req.adminRole,
        roleLabel: ROLES[req.adminRole]?.label,
        access: ROLES[req.adminRole]?.access
      }
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to load admin profile" });
  }
});

/* ---------------- Administrators (Super Admin only; enforced by adminAccess) ---------------- */

const SUB_ADMIN_ROLES = Object.keys(ROLES); // SUPER, APPROVALS, JOBS, SUPPORT, VIEWER

const formatAdmin = (u, selfId) => {
  const role = effectiveRole(u);
  return {
    id: u.id,
    email: u.email,
    name: u.adminName || "",
    role,
    roleLabel: ROLES[role]?.label || role,
    access: ROLES[role]?.access || "",
    isSelf: u.id === selfId,
    createdAt: u.createdAt
  };
};

// Super Admins other than `excludeId` (to keep at least one).
async function countOtherSuperAdmins(excludeId) {
  const admins = await prisma.user.findMany({ where: { role: "ADMIN", NOT: { id: excludeId } }, select: { role: true, adminRole: true } });
  return admins.filter((u) => effectiveRole(u) === "SUPER").length;
}

const adminLoginUrl = () => (process.env.ADMIN_URL || "https://torbit-admin.vercel.app").replace(/\/$/, "");

router.get("/sub-admins", async (req, res) => {
  try {
    const admins = await prisma.user.findMany({
      where: { role: "ADMIN" },
      select: { id: true, email: true, role: true, adminRole: true, adminName: true, createdAt: true },
      orderBy: { createdAt: "asc" }
    });
    res.json({ admins: admins.filter((u) => effectiveRole(u)).map((u) => formatAdmin(u, req.user.id)) });
  } catch (err) {
    console.error("List admins error:", err.message);
    res.status(500).json({ error: "Failed to load administrators" });
  }
});

router.post("/sub-admins", async (req, res) => {
  try {
    const name = String(req.body?.name || "").trim().slice(0, 80);
    const email = String(req.body?.email || "").trim().toLowerCase();
    const role = String(req.body?.role || "").toUpperCase();
    if (!name) return res.status(400).json({ error: "Please enter the administrator's name." });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: "Please enter a valid email address." });
    if (!SUB_ADMIN_ROLES.includes(role)) return res.status(400).json({ error: "Please choose a valid role." });

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing && existing.role !== "ADMIN") {
      return res.status(400).json({ error: "This email already belongs to a job seeker or recruiter account. Use a different email." });
    }
    if (existing && effectiveRole(existing)) {
      return res.status(400).json({ error: "This email is already an administrator." });
    }

    const tempPassword = `Torbit-${crypto.randomBytes(6).toString("hex")}`;
    const passwordHash = await bcrypt.hash(tempPassword, 10);
    const data = { role: "ADMIN", adminRole: role, adminName: name, passwordHash };
    const user = existing
      ? await prisma.user.update({ where: { id: existing.id }, data })           // re-activating a removed admin
      : await prisma.user.create({ data: { email, ...data } });

    let emailSent = true;
    try {
      await sendAdminInviteEmail(email, name, ROLES[role].label, tempPassword, adminLoginUrl());
    } catch (mailErr) {
      emailSent = false;
      console.error("⚠️ Admin invite email failed:", mailErr.message);
    }
    await logAdminAction(prisma, req, { targetType: "ADMIN", targetId: user.id, action: "ADMIN_ADDED", reason: `${email} as ${ROLES[role].label}` });
    res.json({
      success: true,
      admin: formatAdmin(user, req.user.id),
      emailSent,
      // Only returned when the invitation email could not be sent, so the Super Admin can share it securely.
      ...(emailSent ? {} : { temporaryPassword: tempPassword })
    });
  } catch (err) {
    console.error("Add admin error:", err.message);
    res.status(500).json({ error: "Failed to add administrator" });
  }
});

router.patch("/sub-admins/:id", async (req, res) => {
  try {
    const target = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!target || !effectiveRole(target)) return res.status(404).json({ error: "Administrator not found." });
    const data = {};
    if (req.body?.name !== undefined) data.adminName = String(req.body.name).trim().slice(0, 80) || null;
    if (req.body?.role !== undefined) {
      const role = String(req.body.role).toUpperCase();
      if (!SUB_ADMIN_ROLES.includes(role)) return res.status(400).json({ error: "Please choose a valid role." });
      if (role !== effectiveRole(target)) {
        if (target.id === req.user.id) return res.status(400).json({ error: "You can't change your own role." });
        if (effectiveRole(target) === "SUPER" && (await countOtherSuperAdmins(target.id)) === 0) {
          return res.status(400).json({ error: "At least one Super Admin is required." });
        }
      }
      data.adminRole = role;
    }
    const updated = await prisma.user.update({ where: { id: target.id }, data });
    await logAdminAction(prisma, req, { targetType: "ADMIN", targetId: target.id, action: "ADMIN_UPDATED", reason: `${target.email}${data.adminRole ? ` → ${ROLES[data.adminRole].label}` : ""}` });
    res.json({ success: true, admin: formatAdmin(updated, req.user.id) });
  } catch (err) {
    console.error("Update admin error:", err.message);
    res.status(500).json({ error: "Failed to update administrator" });
  }
});

// Removing an administrator revokes access immediately (also for open sessions) and keeps
// their activity log history. Their password is replaced so they can't sign in.
router.delete("/sub-admins/:id", async (req, res) => {
  try {
    const target = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!target || !effectiveRole(target)) return res.status(404).json({ error: "Administrator not found." });
    if (target.id === req.user.id) return res.status(400).json({ error: "You can't remove yourself." });
    if (effectiveRole(target) === "SUPER" && (await countOtherSuperAdmins(target.id)) === 0) {
      return res.status(400).json({ error: "At least one Super Admin is required." });
    }
    await prisma.user.update({
      where: { id: target.id },
      data: { adminRole: "REVOKED", passwordHash: await bcrypt.hash(crypto.randomBytes(32).toString("hex"), 10) }
    });
    await logAdminAction(prisma, req, { targetType: "ADMIN", targetId: target.id, action: "ADMIN_REMOVED", reason: target.email });
    res.json({ success: true });
  } catch (err) {
    console.error("Remove admin error:", err.message);
    res.status(500).json({ error: "Failed to remove administrator" });
  }
});

// 1. GET Admin Stats & Overview
router.get("/stats", async (req, res) => {
  try {
    const [
      totalSeekers,
      totalCompanies,
      pendingApprovals,
      approvedCompanies,
      blockedCompanies,
      activeJobs,
      totalApplications,
      pendingCompanies,
      recentJobs,
      recentApplications
    ] = await Promise.all([
      prisma.seekerProfile.count(),
      prisma.companyProfile.count(),
      prisma.companyProfile.count({ where: { status: "PENDING" } }),
      prisma.companyProfile.count({ where: { status: "APPROVED" } }),
      prisma.companyProfile.count({ where: { status: "BLOCKED" } }),
      prisma.job.count({ where: { status: "ACTIVE" } }),
      prisma.application.count(),
      prisma.companyProfile.findMany({
        where: { status: "PENDING" },
        orderBy: { createdAt: "desc" }
      }),
      prisma.job.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          company: { select: { companyName: true, logoUrl: true } },
          _count: { select: { applications: true } }
        }
      }),
      prisma.application.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          seeker: { select: { fullName: true, phone: true } },
          job: { select: { title: true, company: { select: { companyName: true } } } }
        }
      })
    ]);

    res.json({
      stats: {
        totalSeekers,
        totalCompanies,
        pendingApprovals,
        approvedCompanies,
        blockedCompanies,
        activeJobs,
        totalApplications
      },
      pendingCompanies,
      recentJobs,
      recentApplications
    });
  } catch (err) {
    console.error("Error fetching admin stats:", err);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

// 2. GET Companies (Full Details with Active Jobs and Application counts)
router.get("/companies", async (req, res) => {
  try {
    const companies = await prisma.companyProfile.findMany({
      include: {
        user: { select: { email: true } },
        _count: { select: { jobs: true } },
        jobs: {
          select: {
            id: true,
            status: true,
            _count: { select: { applications: true } }
          }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    const formatted = companies.map((c) => {
      const activeJobs = (c.jobs || []).filter((j) => j.status === "ACTIVE").length;
      const totalApplications = (c.jobs || []).reduce(
        (acc, job) => acc + (job._count?.applications || 0),
        0
      );
      return {
        id: c.id,
        companyName: c.companyName,
        industry: c.industry,
        workEmail: c.workEmail || c.user?.email,
        phone: c.phone,
        gstNumber: c.gstNumber,
        hqLocation: c.hqLocation,
        docUrl: c.docUrl,
        logoUrl: c.logoUrl,
        status: c.status,
        rejectionReason: c.rejectionReason,
        verifiedAt: c.verifiedAt,
        createdAt: c.createdAt,
        activeJobs: activeJobs || c._count?.jobs || 0,
        applications: totalApplications
      };
    });

    res.json({ companies: formatted });
  } catch (err) {
    console.error("Error fetching companies:", err);
    res.status(500).json({ error: "Failed to fetch companies" });
  }
});

// GET Pending Companies
router.get("/companies/pending", async (req, res) => {
  try {
    const pending = await prisma.companyProfile.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { email: true } }
      }
    });
    res.json({ companies: pending });
  } catch (err) {
    console.error("Error fetching pending companies:", err);
    res.status(500).json({ error: "Failed to fetch pending companies" });
  }
});

// 3. Company Approval Actions (Supports both POST & PUT)
const handleApproveCompany = async (req, res) => {
  try {
    const existingCompany = await prisma.companyProfile.findUnique({
      where: { id: req.params.id },
      include: { user: true }
    });

    if (!existingCompany) {
      return res.status(404).json({ error: "Company profile not found." });
    }

    // Random temporary password from a secure generator (the company must change it at first login)
    const tempPassword = generateTempPassword();
    const tempPasswordHash = await bcrypt.hash(tempPassword, 10);

    // Update user password to temp password
    await prisma.user.update({
      where: { id: existingCompany.userId },
      data: { passwordHash: tempPasswordHash }
    });

    // Update company status to APPROVED and mark flag for first login
    const company = await prisma.companyProfile.update({
      where: { id: req.params.id },
      data: {
        status: "APPROVED",
        verifiedAt: new Date(),
        rejectionReason: "TEMP_PASS_ISSUED"
      },
      include: { user: { select: { email: true } } }
    });

    const targetEmail = company.workEmail || company.user?.email || existingCompany.user?.email;
    const clientUrl = process.env.RECRUITER_URL || "http://localhost:3001";

    // Dispatch official approval email with temporary password in background (non-blocking)
    if (targetEmail) {
      sendCompanyApprovalEmail(targetEmail, company.companyName, tempPassword, clientUrl)
        .then(() => console.log(`✉️ [APPROVAL EMAIL SENT] Sent approval email with temporary password to ${targetEmail}`))
        .catch((mailErr) => console.error("⚠️ Failed to send approval email in background:", mailErr));
    }

    await logAdminAction(prisma, req, { targetType: "COMPANY", targetId: req.params.id, action: "COMPANY_APPROVED" });
    res.json({
      success: true,
      message: `Company approved successfully. Temporary password (${tempPassword}) sent to ${targetEmail}.`,
      company,
      temporaryPassword: tempPassword
    });
  } catch (err) {
    console.error("Approve error:", err);
    res.status(500).json({ error: "Failed to approve company" });
  }
};
router.post("/companies/:id/approve", handleApproveCompany);
router.put("/companies/:id/approve", handleApproveCompany);

const handleRejectCompany = async (req, res) => {
  try {
    const { reason } = req.body;
    const existingCompany = await prisma.companyProfile.findUnique({
      where: { id: req.params.id },
      include: { user: true }
    });

    if (!existingCompany) {
      return res.status(404).json({ error: "Company profile not found." });
    }

    const rejectionMsg = reason || "Company registration details could not be verified by the admin team.";

    const company = await prisma.companyProfile.update({
      where: { id: req.params.id },
      data: {
        status: "REJECTED",
        rejectionReason: rejectionMsg
      },
      include: { user: { select: { email: true } } }
    });

    const targetEmail = company.workEmail || company.user?.email || existingCompany.user?.email;

    // Dispatch rejection email in background (non-blocking), unless turned off in admin Settings
    const notify = settingsService.getSettings()?.notifications || {};
    if (targetEmail && notify.companyRejectionEmail !== false) {
      sendCompanyRejectionEmail(targetEmail, company.companyName, rejectionMsg)
        .then(() => console.log(`✉️ [REJECTION EMAIL SENT] Sent rejection email to ${targetEmail}`))
        .catch((mailErr) => console.error("⚠️ Failed to send rejection email in background:", mailErr));
    }

    await logAdminAction(prisma, req, { targetType: "COMPANY", targetId: req.params.id, action: "COMPANY_REJECTED", reason: rejectionMsg });
    res.json({
      success: true,
      message: `Company rejected. Notification email sent to ${targetEmail}.`,
      company
    });
  } catch (err) {
    console.error("Reject error:", err);
    res.status(500).json({ error: "Failed to reject company" });
  }
};
router.post("/companies/:id/reject", handleRejectCompany);
router.put("/companies/:id/reject", handleRejectCompany);

// Request More Info from Company
const handleRequestInfoCompany = async (req, res) => {
  try {
    const { message } = req.body;
    const infoMessage = message || 'Please upload updated KYC documents';
    const company = await prisma.companyProfile.update({
      where: { id: req.params.id },
      data: { rejectionReason: `Info Requested: ${infoMessage}` },
      include: { user: { select: { email: true } } }
    });

    // Tell the company what is needed (non-blocking)
    const infoEmail = company.workEmail || company.user?.email;
    if (infoEmail) {
      sendCompanyInfoRequestEmail(infoEmail, company.companyName, infoMessage)
        .catch((mailErr) => console.error("⚠️ Failed to send info-request email:", mailErr.message));
    }
    await logAdminAction(prisma, req, { targetType: "COMPANY", targetId: req.params.id, action: "COMPANY_INFO_REQUESTED", reason: message });
    res.json({ success: true, company });
  } catch (err) {
    console.error("Request info error:", err);
    res.status(500).json({ error: "Failed to request info" });
  }
};
router.post("/companies/:id/request-info", handleRequestInfoCompany);
router.put("/companies/:id/request-info", handleRequestInfoCompany);

const handleBlockCompany = async (req, res) => {
  try {
    const { reason } = req.body || {};
    const company = await prisma.companyProfile.update({
      where: { id: req.params.id },
      data: { status: "BLOCKED", rejectionReason: reason || "Account Blocked by Administrator" }
    });
    accountStatus.forget(company.userId);
    await logAdminAction(prisma, req, { targetType: "COMPANY", targetId: req.params.id, action: "COMPANY_BLOCKED", reason });
    res.json({ success: true, company });
  } catch (err) {
    console.error("Block error:", err);
    res.status(500).json({ error: "Failed to block company" });
  }
};
// Company name changes waiting for approval (P1-09)
router.get("/rename-requests", async (req, res) => {
  try {
    const requests = await companyRename.list();
    res.json({ requests });
  } catch (err) {
    console.error("Rename requests error:", err);
    res.status(500).json({ error: "Failed to load name change requests" });
  }
});

const handleRenameDecision = (approve) => async (req, res) => {
  try {
    const pending = await companyRename.get(req.params.id);
    if (!pending) return res.status(404).json({ error: "No pending name change for this company." });
    let company = null;
    if (approve) {
      company = await prisma.companyProfile.update({ where: { id: req.params.id }, data: { companyName: pending.to } });
    }
    await companyRename.remove(req.params.id);
    await logAdminAction(prisma, req, {
      targetType: "COMPANY",
      targetId: req.params.id,
      action: approve ? "COMPANY_RENAME_APPROVED" : "COMPANY_RENAME_REJECTED",
      reason: `"${pending.from}" -> "${pending.to}"`
    });
    res.json({ success: true, approved: approve, company });
  } catch (err) {
    console.error("Rename decision error:", err);
    res.status(500).json({ error: "Failed to update the name change request" });
  }
};
router.post("/companies/:id/rename/approve", handleRenameDecision(true));
router.post("/companies/:id/rename/reject", handleRenameDecision(false));

router.post("/companies/:id/block", handleBlockCompany);
router.put("/companies/:id/block", handleBlockCompany);

const handleUnblockCompany = async (req, res) => {
  try {
    const company = await prisma.companyProfile.update({
      where: { id: req.params.id },
      data: { status: "APPROVED", rejectionReason: null }
    });
    accountStatus.forget(company.userId);
    await logAdminAction(prisma, req, { targetType: "COMPANY", targetId: req.params.id, action: "COMPANY_UNBLOCKED" });
    res.json({ success: true, company });
  } catch (err) {
    console.error("Unblock error:", err);
    res.status(500).json({ error: "Failed to unblock company" });
  }
};
router.post("/companies/:id/unblock", handleUnblockCompany);
router.put("/companies/:id/unblock", handleUnblockCompany);

// Edit Company Details & Status by Admin (Supports URL param & JSON body)
const handleStatusOrEditCompany = async (req, res) => {
  try {
    const id = req.params.id || req.body.companyId;
    if (!id) return res.status(400).json({ error: "Company ID is required" });

    const { status, reason, companyName, industry, hqLocation, gstNumber, phone, workEmail, logoUrl } = req.body;
    const data = {};
    if (status) {
      data.status = status;
      if (status === "APPROVED") {
        data.verifiedAt = new Date();
        data.rejectionReason = null;
      } else if (status === "REJECTED" || status === "BLOCKED") {
        data.rejectionReason = reason || `${status} by Administrator`;
      }
    }
    if (companyName) data.companyName = companyName;
    if (industry) data.industry = industry;
    if (hqLocation) data.hqLocation = hqLocation;
    if (gstNumber) data.gstNumber = gstNumber;
    if (phone) data.phone = phone;
    if (workEmail) data.workEmail = workEmail;
    if (logoUrl !== undefined) data.logoUrl = logoUrl ? cleanUrl(logoUrl.trim()) : null;

    const company = await prisma.companyProfile.update({
      where: { id },
      data
    });
    await logAdminAction(prisma, req, { targetType: "COMPANY", targetId: id, action: status ? `COMPANY_STATUS_${status}` : "COMPANY_EDITED", reason });
    res.json({ success: true, company });
  } catch (err) {
    console.error("Update company error:", err);
    res.status(500).json({ error: "Failed to update company" });
  }
};
router.patch("/companies", handleStatusOrEditCompany);
router.patch("/companies/:id", handleStatusOrEditCompany);
router.put("/companies/:id", handleStatusOrEditCompany);

// 4. GET Seekers / Candidates (Full DB Data with Application Status breakdown)
router.get("/seekers", async (req, res) => {
  try {
    const seekers = await prisma.seekerProfile.findMany({
      include: {
        user: { select: { email: true, createdAt: true } },
        applications: {
          select: {
            id: true,
            status: true
          }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    const formatted = seekers.map((s) => {
      const apps = s.applications || [];
      const selectedCount = apps.filter(
        (a) => a.status === "SELECTED" || a.status === "SHORTLISTED"
      ).length;
      const rejectedCount = apps.filter((a) => a.status === "REJECTED").length;
      const pendingCount = apps.filter((a) => a.status === "APPLIED").length;

      return {
        id: s.id,
        userId: s.userId,
        fullName: s.fullName,
        email: s.user?.email || "",
        phone: s.phone,
        avatarUrl: s.avatarUrl,
        dob: s.dob,
        profileCompleted: s.profileCompleted,
        location: s.location || "India",
        qualification: s.qualification || "Graduate",
        experience: s.experience || "Fresher",
        resumeUrl: s.resumeUrl,
        resumeOriginalName: s.resumeOriginalName,
        skills: s.skills,
        currentSalary: s.currentSalary,
        expectedSalary: s.expectedSalary,
        noticePeriod: s.noticePeriod,
        portfolioUrl: s.portfolioUrl,
        status: s.skills?.includes("__BLOCKED__") ? "Blocked" : "Active",
        applications: apps.length,
        selectedCount,
        rejectedCount,
        pendingCount,
        createdAt: s.createdAt
      };
    });

    res.json({ seekers: formatted });
  } catch (err) {
    console.error("Error fetching seekers:", err);
    res.status(500).json({ error: "Failed to fetch seekers" });
  }
});

// Seeker Block / Unblock (Dual POST & PUT)
const handleBlockSeeker = async (req, res) => {
  try {
    const seeker = await prisma.seekerProfile.findUnique({ where: { id: req.params.id } });
    if (!seeker) return res.status(404).json({ error: "Seeker not found" });

    const updatedSkills = (seeker.skills || "") + " __BLOCKED__";
    const updated = await prisma.seekerProfile.update({
      where: { id: req.params.id },
      data: { skills: updatedSkills.trim() }
    });
    accountStatus.forget(seeker.userId);
    await logAdminAction(prisma, req, { targetType: "SEEKER", targetId: req.params.id, action: "SEEKER_BLOCKED" });
    res.json({ success: true, seeker: updated });
  } catch (err) {
    res.status(500).json({ error: "Failed to block seeker" });
  }
};
router.post("/seekers/:id/block", handleBlockSeeker);
router.put("/seekers/:id/block", handleBlockSeeker);

const handleUnblockSeeker = async (req, res) => {
  try {
    const seeker = await prisma.seekerProfile.findUnique({ where: { id: req.params.id } });
    if (!seeker) return res.status(404).json({ error: "Seeker not found" });

    const updatedSkills = (seeker.skills || "").replace(/__BLOCKED__/g, "").trim();
    const updated = await prisma.seekerProfile.update({
      where: { id: req.params.id },
      data: { skills: updatedSkills }
    });
    accountStatus.forget(seeker.userId);
    await logAdminAction(prisma, req, { targetType: "SEEKER", targetId: req.params.id, action: "SEEKER_UNBLOCKED" });
    res.json({ success: true, seeker: updated });
  } catch (err) {
    res.status(500).json({ error: "Failed to unblock seeker" });
  }
};
router.post("/seekers/:id/unblock", handleUnblockSeeker);
router.put("/seekers/:id/unblock", handleUnblockSeeker);

// 5. GET All Jobs
router.get("/jobs", async (req, res) => {
  try {
    const paging = readPaging(req.query); // optional ?limit=&page=
    const [jobs, totalJobs] = await Promise.all([prisma.job.findMany({
      ...(paging ? { skip: paging.skip, take: paging.take } : {}),
      include: {
        company: {
          select: {
            id: true,
            companyName: true,
            status: true,
            industry: true,
            hqLocation: true,
            workEmail: true,
            gstNumber: true
          }
        },
        _count: { select: { applications: true } }
      },
      orderBy: { createdAt: "desc" }
    }), paging ? prisma.job.count() : Promise.resolve(null)]);

    const formatted = jobs.map((j) => {
      let displayStatus = "Active";
      if (j.company?.status === "BLOCKED") {
        displayStatus = "Blocked co.";
      } else if (j.status === "DRAFT") {
        displayStatus = "Draft";
      } else if (j.status === "CLOSED") {
        displayStatus = "Closed";
      } else if (j.status === "EXPIRED") {
        displayStatus = "Expired";
      } else if (j.status === "PAUSED") {
        displayStatus = "Paused";
      } else {
        displayStatus = "Active";
      }

      return {
        id: j.id,
        title: j.title,
        company: j.company?.companyName || "Unknown Company",
        companyStatus: j.company?.status || "APPROVED",
        isSpecialJob: isSpecialJobListing(j),
        category: (j.department === "Others" && j.customDepartment ? j.customDepartment : j.department) || "General",
        location: j.location,
        type: j.jobType,
        workMode: j.workMode,
        salaryMin: j.salaryMin,
        salaryMax: j.salaryMax,
        applicants: j._count?.applications || 0,
        status: displayStatus,
        rawStatus: j.status,
        isFeatured: j.isFeatured,
        isFlagged: !!j.isFlagged,
        flagReason: j.flagReason || "",
        flaggedAt: j.flaggedAt,
        description: j.description,
        skills: j.skills,
        postedOn: new Date(j.createdAt).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric"
        }),
        createdAt: j.createdAt
      };
    });

    res.json({ jobs: formatted, ...(paging ? { pagination: pageInfo(paging, totalJobs) } : {}) });
  } catch (err) {
    console.error("Error fetching jobs:", err);
    res.status(500).json({ error: "Failed to fetch jobs" });
  }
});

// Delete Job (Moderation)
router.delete("/jobs/:id", async (req, res) => {
  try {
    await prisma.job.delete({
      where: { id: req.params.id }
    });
    await logAdminAction(prisma, req, { targetType: "JOB", targetId: req.params.id, action: "JOB_DELETED" });
    res.json({ success: true, message: "Job listing removed permanently" });
  } catch (err) {
    console.error("Delete job error:", err);
    res.status(500).json({ error: "Failed to delete job" });
  }
});

// Update Job Status / Featured
const handleUpdateJob = async (req, res) => {
  try {
    const jobId = req.params.id || req.body.jobId;
    const { status, isFeatured, isFlagged, flagReason } = req.body;
    const data = {};
    if (isFlagged !== undefined) {
      data.isFlagged = Boolean(isFlagged);
      data.flagReason = isFlagged ? String(flagReason || "Flagged for review").slice(0, 500) : null;
      data.flaggedAt = isFlagged ? new Date() : null;
    }
    if (status !== undefined) {
      data.status = String(status).toUpperCase();
    }
    if (isFeatured !== undefined) data.isFeatured = isFeatured;

    const job = await prisma.job.update({
      where: { id: jobId },
      data
    });
    await logAdminAction(prisma, req, {
      targetType: "JOB",
      targetId: jobId,
      action: isFlagged !== undefined ? (isFlagged ? "JOB_FLAGGED" : "JOB_UNFLAGGED")
        : status !== undefined ? `JOB_STATUS_${status}`
        : isFeatured !== undefined ? (isFeatured ? "JOB_FEATURED" : "JOB_UNFEATURED")
        : "JOB_EDITED",
      reason: isFlagged ? data.flagReason : undefined
    });
    res.json({ success: true, job });
  } catch (err) {
    res.status(500).json({ error: "Failed to update job" });
  }
};
router.patch("/jobs", handleUpdateJob);
router.patch("/jobs/:id", handleUpdateJob);
router.put("/jobs/:id", handleUpdateJob);

// 5a. GET All Applications across Platform / Special Jobs in Admin Console
router.get("/applications", async (req, res) => {
  try {
    const { jobId, companyId, status, q } = req.query;
    const where = {};
    if (jobId && jobId !== 'ALL') where.jobId = jobId;
    if (status && status !== 'ALL') {
      where.status = { equals: status, mode: 'insensitive' };
    }
    if (companyId && companyId !== 'ALL') {
      where.job = { companyId };
    }
    if (q) {
      where.OR = [
        { seeker: { fullName: { contains: q, mode: 'insensitive' } } },
        { seeker: { user: { email: { contains: q, mode: 'insensitive' } } } },
        { job: { title: { contains: q, mode: 'insensitive' } } },
        { job: { company: { companyName: { contains: q, mode: 'insensitive' } } } }
      ];
    }

    const paging = readPaging(req.query); // optional ?limit=&page=
    const [applications, totalApplications] = await Promise.all([prisma.application.findMany({
      where,
      ...(paging ? { skip: paging.skip, take: paging.take } : {}),
      include: {
        seeker: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                role: true
              }
            }
          }
        },
        job: {
          include: {
            company: true
          }
        }
      },
      orderBy: { createdAt: "desc" }
    }), paging ? prisma.application.count({ where }) : Promise.resolve(null)]);

    const enrichedApplications = applications.map((a) => {
      const isSpecial = isSpecialJobListing(a.job);
      return {
        ...a,
        isSpecialJob: isSpecial,
        job: a.job ? {
          ...a.job,
          isSpecialJob: isSpecial
        } : null
      };
    });

    res.json({ success: true, applications: enrichedApplications, ...(paging ? { pagination: pageInfo(paging, totalApplications) } : {}) });
  } catch (err) {
    console.error("Error fetching all applications for admin:", err);
    res.status(500).json({ error: "Failed to fetch applications" });
  }
});

// 5b. GET Applicants for a specific job in Admin Console
router.get("/jobs/:id/applications", async (req, res) => {
  try {
    const { id } = req.params;
    const applications = await prisma.application.findMany({
      where: { jobId: id },
      include: {
        seeker: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                role: true
              }
            }
          }
        },
        job: {
          include: {
            company: true
          }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    const enrichedApplications = applications.map((a) => {
      const isSpecial = isSpecialJobListing(a.job);
      return {
        ...a,
        isSpecialJob: isSpecial,
        job: a.job ? {
          ...a.job,
          isSpecialJob: isSpecial
        } : null
      };
    });

    res.json({ success: true, applications: enrichedApplications });
  } catch (err) {
    console.error("Error fetching job applications for admin:", err);
    res.status(500).json({ error: "Failed to fetch job applications" });
  }
});

// 5c. Update Application Status as Admin (Only permitted for Admin-posted Special Jobs)
router.patch("/applications/:id", async (req, res) => {
  try {
    const { status } = req.body;

    const existingApp = await prisma.application.findUnique({
      where: { id: req.params.id },
      include: {
        job: {
          include: {
            company: true
          }
        }
      }
    });

    if (!existingApp) {
      return res.status(404).json({ error: "Application not found" });
    }

    if (!isSpecialJobListing(existingApp.job)) {
      return res.status(403).json({
        error: "Action not permitted: Only candidates for Special Jobs posted by Admin can be shortlisted, selected, or rejected by Admin. Recruiter manages actions for this job."
      });
    }

    const updated = await prisma.application.update({
      where: { id: req.params.id },
      data: { status },
      include: {
        seeker: {
          include: {
            user: { select: { id: true, email: true } }
          }
        },
        job: {
          include: {
            company: { select: { companyName: true } }
          }
        }
      }
    });

    // Send email notification to candidate if email exists
    const seekerEmail = updated.seeker?.user?.email;
    if (seekerEmail && typeof sendApplicantStatusUpdateEmail === "function") {
      sendApplicantStatusUpdateEmail({
        seekerEmail,
        seekerName: updated.seeker?.fullName || "Candidate",
        jobTitle: updated.job?.title || "Job Application",
        companyName: updated.job?.company?.companyName || "Torbit Hiring Enterprise",
        newStatus: status
      }).catch((mailErr) => {
        console.error("⚠️ Error sending status update email to job seeker:", mailErr.message);
      });
    }

    await logAdminAction(prisma, req, { targetType: "APPLICATION", targetId: req.params.id, action: `APPLICATION_${status}` });
    res.json({ success: true, application: updated });
  } catch (err) {
    console.error("Error updating application status:", err);
    res.status(500).json({ error: "Failed to update application status" });
  }
});

// 6. POST Special Job as Admin (Custom Company Selection)
router.post("/jobs", async (req, res) => {
  try {
    const {
      companyName,
      logoUrl,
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
      isFeatured
    } = req.body;

    if (!companyName || !companyName.trim()) {
      return res.status(400).json({ error: "Company name is required for special jobs." });
    }
    if (!title || !title.trim()) {
      return res.status(400).json({ error: "Job title is required." });
    }

    const trimmedCompanyName = companyName.trim();
    const cleanLogoUrl = typeof logoUrl === 'string' && logoUrl.trim() ? (cleanUrl(logoUrl.trim()) || undefined) : undefined;

    // 1. Find or create companyProfile
    let company = await prisma.companyProfile.findFirst({
      where: { companyName: { equals: trimmedCompanyName, mode: "insensitive" } }
    });

    if (!company) {
      const safeSlug = trimmedCompanyName.toLowerCase().replace(/[^a-z0-9]/g, "");
      const uniqueEmail = `special.${safeSlug || "company"}.${Date.now()}@torbit-partner.com`;
      const passwordHash = await bcrypt.hash("TorbitSpecialCompany@2026", 10);

      const companyUser = await prisma.user.create({
        data: {
          email: uniqueEmail,
          passwordHash,
          role: "RECRUITER",
          companyProfile: {
            create: {
              companyName: trimmedCompanyName,
              industry: "Real Estate",
              workEmail: uniqueEmail,
              phone: "9800000000",
              gstNumber: `GST-SPECIAL-${safeSlug.slice(0, 5).toUpperCase()}`,
              hqLocation: location || "India",
              status: "APPROVED",
              verifiedAt: new Date(),
              logoUrl: cleanLogoUrl
            }
          }
        },
        include: { companyProfile: true }
      });
      company = companyUser.companyProfile;
    } else if (cleanLogoUrl && company.logoUrl !== cleanLogoUrl) {
      try {
        company = await prisma.companyProfile.update({
          where: { id: company.id },
          data: { logoUrl: cleanLogoUrl }
        });
      } catch (err) {
        console.warn("Could not update company logoUrl:", err.message);
      }
    }

    // Optionally sync company & logo into platform settings (specialJobCompanies)
    if (req.body.addToTopHiring !== false) {
      try {
        const currentSettings = settingsService.getSettings();
        const existingList = Array.isArray(currentSettings.specialJobCompanies)
          ? [...currentSettings.specialJobCompanies]
          : [];

        const existingIdx = existingList.findIndex(
          (c) => (typeof c === 'string' ? c : c?.name || '').toLowerCase() === trimmedCompanyName.toLowerCase()
        );

        if (existingIdx >= 0) {
          const item = existingList[existingIdx];
          const oldUrl = typeof item === 'object' ? item.logoUrl : '';
          if (cleanLogoUrl && cleanLogoUrl !== oldUrl) {
            existingList[existingIdx] = {
              name: trimmedCompanyName,
              logo: trimmedCompanyName.slice(0, 8).toUpperCase(),
              logoUrl: cleanLogoUrl,
              websiteUrl: typeof item === 'object' ? item.websiteUrl || '' : ''
            };
            await settingsService.updateSettings({ specialJobCompanies: existingList });
          }
        } else if (req.body.addToTopHiring === true) {
          existingList.push({
            name: trimmedCompanyName,
            logo: trimmedCompanyName.slice(0, 8).toUpperCase(),
            logoUrl: cleanLogoUrl || '',
            websiteUrl: ''
          });
          await settingsService.updateSettings({ specialJobCompanies: existingList });
        }
      } catch (settingsErr) {
        console.warn("Could not sync special company to settings:", settingsErr.message);
      }
    }

    // 2. Parse screener questions if any
    let parsedQuestions = null;
    if (customQuestions) {
      parsedQuestions = typeof customQuestions === "string" ? JSON.parse(customQuestions) : customQuestions;
    }

    // 3. Create the Job
    const job = await prisma.job.create({
      data: {
        companyId: company.id,
        title: title.trim(),
        department: department || "Sales & Business Development",
        customDepartment: department === "Others" ? customDepartment : null,
        jobType: jobType || "Full Time",
        workMode: workMode || "On-site",
        location: location || "India",
        expMin: Number(expMin) || 0,
        expMax: Number(expMax) || 5,
        salaryMin: salaryMin ? Number(salaryMin) : null,
        salaryMax: salaryMax ? Number(salaryMax) : null,
        hideSalary: Boolean(hideSalary),
        description: description || "",
        skills: typeof skills === "string" ? skills : JSON.stringify(skills || []),
        openings: Number(openings) || 1,
        customQuestions: parsedQuestions,
        isFeatured: Boolean(isFeatured),
        status: "ACTIVE"
      },
      include: { company: true }
    });

    // 4. Update category job count
    if (department) {
      await prisma.category.updateMany({
        where: { name: department },
        data: { jobCount: { increment: 1 } }
      });
    }

    // Asynchronously dispatch instant email notifications to all subscribers and matching candidates
    dispatchJobAlertNotifications(job, company.companyName).catch((err) => {
      console.error("⚠️ Error notifying candidates for admin job:", err.message);
    });

    // Save job.id to specialJobIds in settings
    try {
      const currentSettings = settingsService.getSettings();
      const existingJobIds = Array.isArray(currentSettings.specialJobIds)
        ? [...currentSettings.specialJobIds]
        : [];
      if (!existingJobIds.includes(job.id)) {
        existingJobIds.push(job.id);
        await settingsService.updateSettings({ specialJobIds: existingJobIds });
      }
    } catch (sErr) {
      console.warn("Could not sync specialJobId to settings:", sErr.message);
    }

    await logAdminAction(prisma, req, { targetType: "JOB", targetId: job.id, action: "SPECIAL_JOB_POSTED", reason: job.title });
    res.json({ success: true, job });
  } catch (err) {
    console.error("Error creating special job:", err);
    res.status(500).json({ error: "Failed to create special job listing." });
  }
});



// 7. Categories API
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

router.post("/categories", async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: "Category name required" });
    }
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const category = await prisma.category.upsert({
      where: { slug },
      update: { name },
      create: { name, slug }
    });
    await logAdminAction(prisma, req, { targetType: "CATEGORY", targetId: category.id, action: "CATEGORY_ADDED", reason: category.name });
    res.json({ success: true, category });
  } catch (err) {
    res.status(500).json({ error: "Failed to create category" });
  }
});

router.delete("/categories/:idOrName", async (req, res) => {
  try {
    const { idOrName } = req.params;
    const decoded = decodeURIComponent(idOrName);
    const slug = decoded.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    
    await prisma.category.deleteMany({
      where: {
        OR: [
          { id: decoded },
          { name: { equals: decoded, mode: "insensitive" } },
          { slug: slug }
        ]
      }
    });
    await logAdminAction(prisma, req, { targetType: "CATEGORY", targetId: decoded, action: "CATEGORY_DELETED" });
    res.json({ success: true, message: `Category '${decoded}' deleted successfully` });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete category" });
  }
});

// 7.5. Dedicated Analytics & Business Intelligence API
router.get("/analytics", async (req, res) => {
  try {
    const timeframe = req.query.timeframe || "7D";
    const now = new Date();

    // 1. Parallel Database Queries for Platform Metrics
    const [
      allSeekers,
      allCompanies,
      totalApplications,
      shortlistedCount,
      selectedCount,
      rejectedCount,
      categoryGroups,
      locationGroups,
      topHiringCompanies
    ] = await Promise.all([
      prisma.seekerProfile.findMany({ select: { id: true, createdAt: true } }),
      prisma.companyProfile.findMany({ select: { id: true, createdAt: true } }),
      prisma.application.count(),
      prisma.application.count({
        where: {
          status: { in: ["SHORTLISTED", "INTERVIEW", "Shortlisted", "Interview"] }
        }
      }),
      prisma.application.count({
        where: {
          status: { in: ["SELECTED", "HIRED", "Selected", "Hired", "OFFERED"] }
        }
      }),
      prisma.application.count({
        where: {
          status: { in: ["REJECTED", "Rejected"] }
        }
      }),
      prisma.job.groupBy({
        by: ["department"],
        _count: { id: true },
        orderBy: { _count: { id: "desc" } },
        take: 6
      }),
      prisma.job.groupBy({
        by: ["location"],
        _count: { id: true },
        orderBy: { _count: { id: "desc" } },
        take: 6
      }),
      prisma.companyProfile.findMany({
        where: { status: { in: ["APPROVED", "ACTIVE"] } },
        take: 5,
        orderBy: { jobs: { _count: "desc" } },
        select: {
          id: true,
          companyName: true,
          industry: true,
          logoUrl: true,
          _count: { select: { jobs: true } }
        }
      })
    ]);

    // 2. Compute Exact Sign-up Trends based on Timeframe
    let signUpTrends = [];
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    if (timeframe === "7D") {
      // Past 7 Days (consecutive calendar days ending today)
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        
        const startOfDay = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
        const endOfDay = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);

        const seekersCount = allSeekers.filter(s => {
          const cDate = new Date(s.createdAt);
          return cDate >= startOfDay && cDate <= endOfDay;
        }).length;

        const companiesCount = allCompanies.filter(c => {
          const cDate = new Date(c.createdAt);
          return cDate >= startOfDay && cDate <= endOfDay;
        }).length;

        const isToday = i === 0;
        const dayLabel = dayNames[d.getDay()];
        const dateLabel = `${d.getDate()} ${monthNames[d.getMonth()]}`;

        signUpTrends.push({
          day: isToday ? `${dayLabel} (Today)` : dayLabel,
          shortDay: dayLabel,
          date: dateLabel,
          isoDate: startOfDay.toISOString().split("T")[0],
          seekers: seekersCount,
          companies: companiesCount,
          total: seekersCount + companiesCount
        });
      }
    } else if (timeframe === "30D") {
      // Past 30 Days
      for (let i = 29; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        
        const startOfDay = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
        const endOfDay = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);

        const seekersCount = allSeekers.filter(s => {
          const cDate = new Date(s.createdAt);
          return cDate >= startOfDay && cDate <= endOfDay;
        }).length;

        const companiesCount = allCompanies.filter(c => {
          const cDate = new Date(c.createdAt);
          return cDate >= startOfDay && cDate <= endOfDay;
        }).length;

        const dateLabel = `${d.getDate()} ${monthNames[d.getMonth()]}`;

        signUpTrends.push({
          day: dateLabel,
          shortDay: dayNames[d.getDay()],
          date: dateLabel,
          isoDate: startOfDay.toISOString().split("T")[0],
          seekers: seekersCount,
          companies: companiesCount,
          total: seekersCount + companiesCount
        });
      }
    } else if (timeframe === "90D") {
      // Past 12 Weeks
      for (let i = 11; i >= 0; i--) {
        const weekEnd = new Date(now);
        weekEnd.setDate(weekEnd.getDate() - (i * 7));
        const weekStart = new Date(weekEnd);
        weekStart.setDate(weekStart.getDate() - 6);

        const startOfRange = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate(), 0, 0, 0, 0);
        const endOfRange = new Date(weekEnd.getFullYear(), weekEnd.getMonth(), weekEnd.getDate(), 23, 59, 59, 999);

        const seekersCount = allSeekers.filter(s => {
          const cDate = new Date(s.createdAt);
          return cDate >= startOfRange && cDate <= endOfRange;
        }).length;

        const companiesCount = allCompanies.filter(c => {
          const cDate = new Date(c.createdAt);
          return cDate >= startOfRange && cDate <= endOfRange;
        }).length;

        const label = `Wk ${12 - i} (${weekStart.getDate()}-${weekEnd.getDate()} ${monthNames[weekEnd.getMonth()]})`;

        signUpTrends.push({
          day: `Wk ${12 - i}`,
          date: label,
          isoDate: startOfRange.toISOString().split("T")[0],
          seekers: seekersCount,
          companies: companiesCount,
          total: seekersCount + companiesCount
        });
      }
    } else {
      // ALL: Past 6 Months
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const startOfMonth = new Date(d.getFullYear(), d.getMonth(), 1, 0, 0, 0, 0);
        const endOfMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);

        const seekersCount = allSeekers.filter(s => {
          const cDate = new Date(s.createdAt);
          return cDate >= startOfMonth && cDate <= endOfMonth;
        }).length;

        const companiesCount = allCompanies.filter(c => {
          const cDate = new Date(c.createdAt);
          return cDate >= startOfMonth && cDate <= endOfMonth;
        }).length;

        const label = `${monthNames[d.getMonth()]} ${d.getFullYear().toString().slice(2)}`;

        signUpTrends.push({
          day: label,
          date: label,
          isoDate: startOfMonth.toISOString().split("T")[0],
          seekers: seekersCount,
          companies: companiesCount,
          total: seekersCount + companiesCount
        });
      }
    }

    // 3. Conversion Rates
    const appliedToShortlistedRate = totalApplications > 0
      ? Math.round((shortlistedCount / totalApplications) * 100)
      : 0;
    const shortlistedToSelectedRate = shortlistedCount > 0
      ? Math.round((selectedCount / shortlistedCount) * 100)
      : 0;
    const overallPlacementRate = totalApplications > 0
      ? Math.round((selectedCount / totalApplications) * 100)
      : 0;

    // 4. Formatted Categories & Locations
    const topCategories = categoryGroups.map(cg => ({
      name: cg.department || "General",
      count: cg._count.id
    }));

    const topLocations = locationGroups.map(lg => ({
      city: lg.location || "Pan-India",
      jobs: lg._count.id
    }));

    const mostActiveCompanies = topHiringCompanies.map(c => ({
      id: c.id,
      name: c.companyName,
      industry: c.industry,
      logoUrl: c.logoUrl,
      activeJobs: c._count.jobs
    }));

    res.json({
      timeframe,
      totalSeekers: allSeekers.length,
      totalCompanies: allCompanies.length,
      appliedCount: totalApplications,
      shortlistedCount,
      selectedCount,
      rejectedCount,
      conversionRates: {
        appliedToShortlistedRate,
        shortlistedToSelectedRate,
        overallPlacementRate
      },
      signUpTrends,
      topCategories,
      topLocations,
      mostActiveCompanies
    });
  } catch (err) {
    console.error("Error fetching analytics data:", err);
    res.status(500).json({ error: "Failed to generate analytics report" });
  }
});

// Admin activity log (most recent first)
router.get("/audit-log", async (req, res) => {
  try {
    const take = Math.min(Math.max(parseInt(req.query.limit, 10) || 50, 1), 200);
    const entries = await prisma.adminAuditLog.findMany({
      orderBy: { createdAt: "desc" },
      take,
      include: { admin: { select: { email: true } } }
    });
    res.json({
      entries: entries.map((e) => ({
        id: e.id,
        createdAt: e.createdAt,
        adminEmail: e.admin?.email || "",
        targetType: e.targetType,
        targetId: e.targetId,
        action: e.action,
        reason: e.reason
      }))
    });
  } catch (err) {
    console.error("Audit log fetch error:", err.message);
    res.status(500).json({ error: "Failed to load activity log" });
  }
});

// 8. Settings API
router.get("/settings", async (req, res) => {
  res.json({ settings: settingsService.getSettings() });
});

router.put("/settings", async (req, res) => {
  try {
    const updated = await settingsService.updateSettings(req.body);
    await logAdminAction(prisma, req, { targetType: "SETTINGS", targetId: "platform", action: "SETTINGS_UPDATED", reason: Object.keys(req.body || {}).join(", ") });
    res.json({ success: true, settings: updated });
  } catch (err) {
    res.status(500).json({ error: "Failed to save settings" });
  }
});

module.exports = router;