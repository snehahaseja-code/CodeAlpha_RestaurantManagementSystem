const Admin = require('../models/Admin');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const generateToken = require('../utils/generateToken');

/**
 * @desc    Register the first admin.
 *          For safety, once ANY admin exists, further registrations
 *          require a valid admin token (handled at the route level).
 * @route   POST /api/auth/register
 * @access  Public for the first admin, then Private
 */
const registerAdmin = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const exists = await Admin.findOne({ email });
  if (exists) throw new ApiError(409, 'An admin with this email already exists');

  const admin = await Admin.create({ name, email, password });

  res.status(201).json({
    success: true,
    data: {
      _id: admin._id,
      name: admin.name,
      email: admin.email,
      token: generateToken(admin._id),
    },
  });
});

/**
 * @desc    Admin login — returns a JWT on success
 * @route   POST /api/auth/login
 * @access  Public
 */
const loginAdmin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // password has select:false, so explicitly include it
  const admin = await Admin.findOne({ email }).select('+password');

  // Same message for both failures so attackers can't enumerate emails
  if (!admin || !(await admin.matchPassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  res.status(200).json({
    success: true,
    data: {
      _id: admin._id,
      name: admin.name,
      email: admin.email,
      token: generateToken(admin._id),
    },
  });
});

/**
 * @desc    Get the currently logged-in admin's profile
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, data: req.admin });
});

module.exports = { registerAdmin, loginAdmin, getMe };
