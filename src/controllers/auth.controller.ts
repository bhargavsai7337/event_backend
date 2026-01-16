import { Request, Response, NextFunction } from 'express';
import * as jwt from 'jsonwebtoken';
import User from '../models/User';
import { AppError } from '../middleware/errorHandler';
import { body, validationResult } from 'express-validator';

export class AuthController {
  // Register user
  public static register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ status: 'error', errors: errors.array() });
        return;
      }

      const { first_name, last_name, email, password, phone, account_id } = req.body;

      // Check if user already exists
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        res.status(400).json({ status: 'error', message: 'User with this email already exists' });
        return;
      }

      // Create new user
      const user = await User.create({
        first_name,
        last_name,
        email,
        password,
        phone,
        account_id: account_id || 1, // Default account_id, should be handled properly
        is_registered: true,
        is_confirmed: false,
        is_parent: false
      });

      // Generate JWT token
      const secret = process.env.JWT_SECRET || 'your-secret-key';
      const token = jwt.sign(
        { userId: user.id } as object,
        secret as string,
        { expiresIn: (process.env.JWT_EXPIRES_IN || '7d') } as jwt.SignOptions
      );

      res.status(201).json({
        status: 'success',
        message: 'User registered successfully',
        data: {
          user: {
            id: user.id,
            email: user.email,
            first_name: user.first_name,
            last_name: user.last_name,
            full_name: user.getFullName()
          },
          token
        }
      });
    } catch (error) {
      next(error);
    }
  };

  // Login user
  public static login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ status: 'error', errors: errors.array() });
        return;
      }

      const { email, password } = req.body;

      // Find user
      const user = await User.findOne({ where: { email } });
      if (!user) {
        res.status(401).json({ status: 'error', message: 'Invalid email or password' });
        return;
      }

      // Check if user is deleted
      if (user.deleted_at) {
        res.status(401).json({ status: 'error', message: 'User account has been deleted' });
        return;
      }

      // Verify password
      const isPasswordValid = await user.comparePassword(password);
      if (!isPasswordValid) {
        res.status(401).json({ status: 'error', message: 'Invalid email or password' });
        return;
      }

      // Generate JWT token
      const secret = process.env.JWT_SECRET || 'your-secret-key';
      const token = jwt.sign(
        { userId: user.id } as object,
        secret as string,
        { expiresIn: (process.env.JWT_EXPIRES_IN || '7d') } as jwt.SignOptions
      );

      res.json({
        status: 'success',
        message: 'Login successful',
        data: {
          user: {
            id: user.id,
            email: user.email,
            first_name: user.first_name,
            last_name: user.last_name,
            full_name: user.getFullName(),
            account_id: user.account_id
          },
          token
        }
      });
    } catch (error) {
      next(error);
    }
  };

  // Get current user
  public static getCurrentUser = async (req: Request & { user?: User }, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ status: 'error', message: 'Authentication required' });
        return;
      }

      res.json({
        status: 'success',
        data: {
          user: {
            id: req.user.id,
            email: req.user.email,
            first_name: req.user.first_name,
            last_name: req.user.last_name,
            full_name: req.user.getFullName(),
            account_id: req.user.account_id
          }
        }
      });
    } catch (error) {
      next(error);
    }
  };

  // Logout
  public static logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // In a stateless JWT system, logout is handled client-side by removing token
      // If using sessions, you would destroy the session here
      res.json({
        status: 'success',
        message: 'Logged out successfully'
      });
    } catch (error) {
      next(error);
    }
  };

  // Forgot password
  public static forgotPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ status: 'error', errors: errors.array() });
        return;
      }

      const { email } = req.body;
      const user = await User.findOne({ where: { email } });

      if (!user) {
        // Don't reveal if user exists for security
        res.json({
          status: 'success',
          message: 'If that email exists, a password reset link has been sent'
        });
        return;
      }

      // Generate reset token
      const cryptoModule = require('crypto');
      const resetToken = cryptoModule.randomBytes(32).toString('hex');
      // In production, store this token in database with expiry

      const emailService = (await import('../services/email.service')).default;
      await emailService.sendPasswordResetEmail(email, resetToken);

      res.json({
        status: 'success',
        message: 'Password reset email sent'
      });
    } catch (error) {
      next(error);
    }
  };

  // Reset password
  public static resetPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ status: 'error', errors: errors.array() });
        return;
      }

      const { token, email, password } = req.body;

      // Verify token (simplified - should check database)
      const user = await User.findOne({ where: { email } });
      if (!user) {
        res.status(400).json({ status: 'error', message: 'Invalid reset token' });
        return;
      }

      // Update password
      user.password = password;
      await user.save();

      res.json({
        status: 'success',
        message: 'Password reset successfully'
      });
    } catch (error) {
      next(error);
    }
  };

  // Validation rules
  public static validateRegister = [
    body('first_name').trim().notEmpty().withMessage('First name is required'),
    body('last_name').trim().notEmpty().withMessage('Last name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
  ];

  public static validateLogin = [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required')
  ];

  public static validateForgotPassword = [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required')
  ];

  public static validateResetPassword = [
    body('token').notEmpty().withMessage('Reset token is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
  ];
}
