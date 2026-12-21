export const checkPermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Not authorized" });
    }

    const permissions = Array.isArray(req.user.permissions)
      ? req.user.permissions
      : [];

    if (!permissions.includes(permission) && req.user.role !== "ADMIN") {
      return res.status(403).json({ message: "Permission denied" });
    }

    return next();
  };
};
