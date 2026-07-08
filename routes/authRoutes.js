const express = require('express');
const router = express.Router();

const Admin = require('../models/Admin');
const { registerAdmin, loginAdmin, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const {
  loginValidationRules,
  registerValidationRules,
  validate,
} = require('../middleware/validators');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Bootstrap guard:
 * - If NO admin exists yet, registration is open (first-time setup).
 * - Once at least one admin exists, only a logged-in admin
 *   can create additional admins.
 */
const firstAdminOrProtect = asyncHandler(async (req, res, next) => {
  const adminCount = await Admin.countDocuments();
  if (adminCount === 0) return next(); // open registration for the very first admin
  return protect(req, res, next); // otherwise require a valid token
});

router.post('/register', firstAdminOrProtect, registerValidationRules, validate, registerAdmin);
router.post('/login', loginValidationRules, validate, loginAdmin);
router.get('/me', protect, getMe);

module.exports = router;
