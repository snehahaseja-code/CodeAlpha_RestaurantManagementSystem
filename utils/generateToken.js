const jwt = require('jsonwebtoken');

/**
 * Sign a JWT containing the admin's id.
 * The secret and expiry come from environment variables.
 */
const generateToken = (adminId) =>
  jwt.sign({ id: adminId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });

module.exports = generateToken;
