// Records admin actions in the AdminAuditLog table.
// Never throws: a logging problem must not block the admin action itself.

async function logAdminAction(prisma, req, { targetType, targetId, action, reason }) {
  try {
    if (!req?.user?.id) return;
    await prisma.adminAuditLog.create({
      data: {
        adminId: req.user.id,
        targetType: String(targetType || "UNKNOWN").slice(0, 50),
        targetId: String(targetId || "-").slice(0, 100),
        action: String(action || "UNKNOWN").slice(0, 100),
        reason: reason ? String(reason).slice(0, 500) : null
      }
    });
  } catch (err) {
    console.error("⚠️ Admin audit log write failed:", err.message);
  }
}

module.exports = { logAdminAction };
