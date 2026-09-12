const createHttpError = require("http-errors");

// call -> verifyRole("Admin", "Manager", ...)
const verifyRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      const error = createHttpError(401, "Access Denied. No user found");
      return next(error);
    }

    if (!allowedRoles.includes(req.user.role)) {
      const error = createHttpError(
        403,
        "Access Denied. You don't have permission to perform this action"
      );
      return next(error);
    }

    next();
  };
};

module.exports = verifyRole;