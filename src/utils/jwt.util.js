const jwt = require('jsonwebtoken');
const config = require('../config/config');

/**
 * Generate JWT token
 */
const generateToken = (userId, accountId) => {
  return jwt.sign(
    { userId, accountId },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );
};

/**
 * Verify JWT token
 */
const verifyToken = (token) => {
  return jwt.verify(token, config.jwt.secret);
};

/**
 * Decode JWT token without verification
 */
const decodeToken = (token) => {
  return jwt.decode(token);
};

module.exports = {
  generateToken,
  verifyToken,
  decodeToken
};
