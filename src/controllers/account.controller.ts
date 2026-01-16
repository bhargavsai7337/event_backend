import { Request, Response, NextFunction } from 'express';
import Account from '../models/Account';
import User from '../models/User';
import { AppError } from '../middleware/errorHandler';
import { body, validationResult } from 'express-validator';

export class AccountController {
  public static getAccount = async (req: Request & { user?: any }, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const account = await Account.findByPk(req.user.account_id, {
        include: [{ model: User, as: 'users' }]
      });

      if (!account) {
        res.status(404).json({ status: 'error', message: 'Account not found' });
        return;
      }

      res.json({
        status: 'success',
        data: { account }
      });
    } catch (error) {
      next(error);
    }
  };

  public static updateAccount = async (req: Request & { user?: any }, res: Response, next: NextFunction): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ status: 'error', errors: errors.array() });
        return;
      }

      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const account = await Account.findByPk(req.user.account_id);
      if (!account) {
        res.status(404).json({ status: 'error', message: 'Account not found' });
        return;
      }

      const {
        first_name,
        last_name,
        email,
        timezone_id,
        currency_id,
        address1,
        address2,
        city,
        state,
        postal_code,
        country_id
      } = req.body;

      await account.update({
        first_name: first_name || account.first_name,
        last_name: last_name || account.last_name,
        email: email || account.email,
        timezone_id: timezone_id || account.timezone_id,
        currency_id: currency_id || account.currency_id,
        address1: address1 || account.address1,
        address2: address2 || account.address2,
        city: city || account.city,
        state: state || account.state,
        postal_code: postal_code || account.postal_code,
        country_id: country_id || account.country_id
      });

      res.json({
        status: 'success',
        message: 'Account updated successfully',
        data: { account }
      });
    } catch (error) {
      next(error);
    }
  };

  public static inviteUser = async (req: Request & { user?: any }, res: Response, next: NextFunction): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ status: 'error', errors: errors.array() });
        return;
      }

      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const { email, first_name, last_name } = req.body;

      // Check if user already exists
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        res.status(400).json({ status: 'error', message: 'User with this email already exists' });
        return;
      }

      // Create user with invitation (they'll need to set password)
      const crypto = require('crypto');
      const user = await User.create({
        email,
        first_name,
        last_name,
        account_id: req.user.account_id,
        is_registered: false,
        is_confirmed: false,
        is_parent: false, // Default to false for invited users
        password: crypto.randomBytes(32).toString('hex') // Temporary password
      });

      // Send invitation email
      const emailService = (await import('../services/email.service')).default;
      const inviteUrl = `${process.env.FRONTEND_URL}/invite?token=${user.confirmation_code}`;
      
      await emailService.sendEmail({
        to: email,
        subject: 'Invitation to join event booking system',
        html: `
          <h2>You've been invited!</h2>
          <p>Hi ${first_name},</p>
          <p>You've been invited to join the event booking system.</p>
          <p><a href="${inviteUrl}">Click here to accept the invitation</a></p>
        `
      });

      res.status(201).json({
        status: 'success',
        message: 'User invited successfully',
        data: { user }
      });
    } catch (error) {
      next(error);
    }
  };

  public static validateUpdate = [
    body('email').optional().isEmail().withMessage('Valid email is required'),
    body('first_name').optional().trim().notEmpty().withMessage('First name is required'),
    body('last_name').optional().trim().notEmpty().withMessage('Last name is required')
  ];

  public static validateInvite = [
    body('email').isEmail().withMessage('Valid email is required'),
    body('first_name').trim().notEmpty().withMessage('First name is required'),
    body('last_name').trim().notEmpty().withMessage('Last name is required')
  ];
}
