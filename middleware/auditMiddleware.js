import AuditLog from "../models/auditLog.js";

export const recordAudit = async ({ action, performedBy, targetId }) => {
  await AuditLog.create({
    action,
    performedBy,
    targetId: targetId || null,
  });
};

export const logAction = (action) => {
  return async (req, res, next) => {
    try {
      await recordAudit({
        action,
        performedBy: req.user?.id,
        targetId: req.params.id,
      });
      return next();
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  };
};
