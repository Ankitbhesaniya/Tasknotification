export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new Error('User not authenticated'));
    }
    if (!roles.includes(req.user.role)) {
      return next(
        new Error(`Role ${req.user.role} is not authorized to access this resource`)
      );
    }

    next();
  };
};

export const adminOnly = authorize('Admin');
export const allRoles = authorize('Admin', 'User');
export const userOnly = authorize('User');