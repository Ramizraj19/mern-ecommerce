import { protect } from './authMiddleware.js';

// Admin only middleware
const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({
      success: false,
      message: 'Access denied. Admin privileges required.'
    });
  }
};

// Combined middleware for admin routes
const adminOnly = [protect, admin];

export { admin, adminOnly };