// Admin roles (P2-17). Every admin keeps role "ADMIN"; User.adminRole sets what they may change.
//   null / SUPER  – everything, including Settings, categories and managing administrators
//   APPROVALS     – approve / reject / request info on companies
//   JOBS          – jobs (edit, feature, flag, delete, post special jobs) and application status
//   SUPPORT       – block / unblock candidates, request info from companies
//   VIEWER        – view only
//   REVOKED       – no access (removed administrator)
// All roles can view everything in the admin console.

const ROLES = {
  SUPER: { label: "Super Admin", access: "Full access, including Settings and managing administrators" },
  APPROVALS: { label: "Approvals-only Admin", access: "Approve, reject or request info on company registrations" },
  JOBS: { label: "Job Moderation Admin", access: "Edit, feature, flag and delete jobs; update application status" },
  SUPPORT: { label: "Support Admin", access: "Block / unblock candidates; request info from companies" },
  VIEWER: { label: "Read-Only Viewer", access: "View everything, change nothing" },
};

/** The admin's effective role, or null if the account is not (or no longer) an admin. */
function effectiveRole(user) {
  if (!user || user.role !== "ADMIN") return null;
  if (user.adminRole === "REVOKED") return null;
  return ROLES[user.adminRole] ? user.adminRole : "SUPER";
}

async function getAdminRole(prisma, userId) {
  if (!userId) return null;
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { role: true, adminRole: true } });
  return effectiveRole(user);
}

/** Whether a role may make this request to the /api/admin router (path relative to the router). */
function canPerform(role, method, path) {
  if (role === "SUPER") return true;
  const p = String(path || "").split("?")[0].replace(/\/+$/, "") || "/";
  const m = String(method || "GET").toUpperCase();
  if (p.startsWith("/sub-admins")) return false;           // managing administrators: Super Admin only
  if (m === "GET" || m === "HEAD") return true;            // every admin role can view
  const write = (re, methods) => methods.includes(m) && re.test(p);
  switch (role) {
    case "APPROVALS":
      return write(/^\/companies\/[^/]+\/(approve|reject|request-info|rename\/(approve|reject))$/, ["POST", "PUT"]);
    case "JOBS":
      return write(/^\/jobs(\/[^/]+)?$/, ["POST", "PATCH", "PUT", "DELETE"]) ||
        write(/^\/applications\/[^/]+$/, ["PATCH"]);
    case "SUPPORT":
      return write(/^\/seekers\/[^/]+\/(block|unblock)$/, ["POST", "PUT"]) ||
        write(/^\/companies\/[^/]+\/request-info$/, ["POST", "PUT"]);
    default:
      return false;                                         // VIEWER and unknown roles: view only
  }
}

/** Express middleware for the admin router (after the ADMIN token check). */
function adminAccess(prisma) {
  return async (req, res, next) => {
    try {
      const role = await getAdminRole(prisma, req.user?.id);
      if (!role) return res.status(403).json({ error: "Your admin access has been removed." });
      req.adminRole = role;
      if (!canPerform(role, req.method, req.path)) {
        return res.status(403).json({ error: `Your admin role (${ROLES[role].label}) does not allow this action.`, code: "ROLE_FORBIDDEN" });
      }
      next();
    } catch (err) {
      console.error("Admin access check failed:", err.message);
      res.status(500).json({ error: "Could not verify admin access." });
    }
  };
}

/** Admin roles allowed to change jobs / application status through the shared (non-admin) routes. */
async function adminCanModerateJobs(prisma, user) {
  if (!user || user.role !== "ADMIN") return false;
  const role = await getAdminRole(prisma, user.id);
  return role === "SUPER" || role === "JOBS";
}

module.exports = { ROLES, effectiveRole, getAdminRole, canPerform, adminAccess, adminCanModerateJobs };
