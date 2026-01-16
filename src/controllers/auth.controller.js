const { User, Account } = require('../models');
const { generateToken } = require('../utils/jwt.util');
const { asyncHandler, AppError } = require('../utils/error.util');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

/**
 * Register a new user
 */
const register = asyncHandler(async (req, res) => {
  const { first_name, last_name, email, password, phone } = req.body;

  // Validate input
  if (!email || !password) {
    throw new AppError('Email and password are required', 400);
  }

  // Check if user already exists
  const existingUser = await User.findOne({ where: { email } });
  if (existingUser) {
    throw new AppError('User with this email already exists', 400);
  }

  // Create account first
  const account = await Account.create({
    first_name,
    last_name,
    email,
    is_active: true
  });

  // Create user
  const confirmationCode = uuidv4();
  const user = await User.create({
    account_id: account.id,
    first_name,
    last_name,
    email,
    password, // Will be hashed by model hook
    phone,
    confirmation_code: confirmationCode,
    is_registered: true,
    is_confirmed: false // Set to true if email verification not required
  });

  // Generate token
  const token = generateToken(user.id, account.id);

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: {
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        account_id: account.id
      },
      token
    }
  });
});

/**
 * Login user
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Validate input
  if (!email || !password) {
    throw new AppError('Email and password are required', 400);
  }

  // Find user with password included
  const user = await User.scope('defaultScope').findOne({
    where: { email },
    include: [{ model: Account, as: 'account' }]
  });

  if (!user) {
    throw new AppError('Invalid credentials', 401);
  }

  // Check if user is confirmed
  if (!user.is_confirmed) {
    throw new AppError('Please confirm your email address', 401);
  }

  // Verify password
  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new AppError('Invalid credentials', 401);
  }

  // Update last login
  await Account.update(
    { 
      last_login_date: new Date(),
      last_ip: req.ip 
    },
    { where: { id: user.account_id } }
  );

  // Generate token
  const token = generateToken(user.id, user.account_id);

  // Remove password from response
  const userResponse = {
    id: user.id,
    email: user.email,
    first_name: user.first_name,
    last_name: user.last_name,
    account_id: user.account_id,
    account: user.account
  };

  res.json({
    success: true,
    message: 'Login successful',
    data: {
      user: userResponse,
      token
    }
  });
});

/**
 * Get current user
 */
const getCurrentUser = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.userId, {
    include: [{ model: Account, as: 'account' }],
    attributes: { exclude: ['password', 'remember_token'] }
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  res.json({
    success: true,
    data: { user }
  });
});

/**
 * Logout user (client-side token removal)
 */
const logout = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    message: 'Logout successful'
  });
});

/**
 * Forgot password
 */
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    throw new AppError('Email is required', 400);
  }

  const user = await User.findOne({ where: { email } });
  
  if (!user) {
    // Don't reveal if email exists for security
    return res.json({
      success: true,
      message: 'If an account exists with this email, a password reset link has been sent'
    });
  }

  // Generate reset token
  const resetToken = uuidv4();
  user.confirmation_code = resetToken;
  await user.save();

  // TODO: Send email with reset link
  // await emailService.sendPasswordReset(user.email, resetToken);

  res.json({
    success: true,
    message: 'If an account exists with this email, a password reset link has been sent'
  });
});

/**
 * Reset password
 */
const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;

  if (!token || !password) {
    throw new AppError('Token and password are required', 400);
  }

  const user = await User.findOne({
    where: { confirmation_code: token }
  });

  if (!user) {
    throw new AppError('Invalid or expired reset token', 400);
  }

  // Update password
  user.password = password;
  user.confirmation_code = null;
  await user.save();

  res.json({
    success: true,
    message: 'Password reset successful'
  });
});

module.exports = {
  register,
  login,
  getCurrentUser,
  logout,
  forgotPassword,
  resetPassword
};
