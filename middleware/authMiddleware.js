const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Protect middleware for admin-only routes.
 * Expects: Authorization: Bearer <token>
 * On success, attaches the admin document to req.admin.
 */
const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new ApiError(401, 'Not authorized, no token provided');
  }

  const token = authHeader.split(' ')[1];

  // Throws JsonWebTokenError / TokenExpiredError -> handled centrally
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  const admin = await Admin.findById(decoded.id);
  if (!admin) {
    throw new ApiError(401, 'Not authorized, admin no longer exists');
  }

  req.admin = admin;
  next();
});

module.exports = { protect };
