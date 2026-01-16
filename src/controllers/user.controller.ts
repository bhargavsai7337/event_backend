import { Request, Response, NextFunction } from 'express';
import User from '../models/User';
import { AppError } from '../middleware/errorHandler';

export class UserController {
  public static index = async (req: Request & { user?: any }, res: Response, next: NextFunction): Promise<void> => {
    try {
      const where: any = {};
      if (req.user?.account_id) {
        where.account_id = req.user.account_id;
      }

      const users = await User.findAll({
        where,
        attributes: { exclude: ['password', 'remember_token', 'api_token'] }
      });

      res.json({ status: 'success', data: { users } });
    } catch (error) {
      next(error);
    }
  };

  public static show = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const user = await User.findByPk(id, {
        attributes: { exclude: ['password', 'remember_token', 'api_token'] }
      });

      if (!user) {
        res.status(404).json({ status: 'error', message: 'User not found' });
        return;
      }

      res.json({ status: 'success', data: { user } });
    } catch (error) {
      next(error);
    }
  };

  public static update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const user = await User.findByPk(id);

      if (!user) {
        res.status(404).json({ status: 'error', message: 'User not found' });
        return;
      }

      const { password, ...updateData } = req.body;
      await user.update(updateData);

      if (password) {
        user.password = password;
        await user.save();
      }

      res.json({ status: 'success', data: { user } });
    } catch (error) {
      next(error);
    }
  };

  public static destroy = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const user = await User.findByPk(id);

      if (!user) {
        res.status(404).json({ status: 'error', message: 'User not found' });
        return;
      }

      await user.destroy();
      res.json({ status: 'success', message: 'User deleted successfully' });
    } catch (error) {
      next(error);
    }
  };
}
