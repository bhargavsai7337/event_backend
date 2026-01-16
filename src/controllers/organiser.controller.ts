import { Request, Response, NextFunction } from 'express';
import Organiser from '../models/Organiser';
import Event from '../models/Event';
import { AppError } from '../middleware/errorHandler';
import { body, validationResult } from 'express-validator';

export class OrganiserController {
  public static index = async (req: Request & { user?: any }, res: Response, next: NextFunction): Promise<void> => {
    try {
      const where: any = {};
      if (req.user?.account_id) {
        where.account_id = req.user.account_id;
      }

      const organisers = await Organiser.findAll({
        where,
        include: [{ model: Event, as: 'events', attributes: ['id', 'title'] }]
      });

      res.json({ status: 'success', data: { organisers } });
    } catch (error) {
      next(error);
    }
  };

  public static show = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const organiser = await Organiser.findByPk(id, {
        include: [{ model: Event, as: 'events' }]
      });

      if (!organiser) {
        res.status(404).json({ status: 'error', message: 'Organiser not found' });
        return;
      }

      res.json({ status: 'success', data: { organiser } });
    } catch (error) {
      next(error);
    }
  };

  public static create = async (req: Request & { user?: any }, res: Response, next: NextFunction): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ status: 'error', errors: errors.array() });
        return;
      }

      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      const organiser = await Organiser.create({
        ...req.body,
        account_id: req.user.account_id
      });

      res.status(201).json({ status: 'success', data: { organiser } });
    } catch (error) {
      next(error);
    }
  };

  public static update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const organiser = await Organiser.findByPk(id);

      if (!organiser) {
        res.status(404).json({ status: 'error', message: 'Organiser not found' });
        return;
      }

      await organiser.update(req.body);
      res.json({ status: 'success', data: { organiser } });
    } catch (error) {
      next(error);
    }
  };

  public static destroy = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const organiser = await Organiser.findByPk(id);

      if (!organiser) {
        res.status(404).json({ status: 'error', message: 'Organiser not found' });
        return;
      }

      await organiser.destroy();
      res.json({ status: 'success', message: 'Organiser deleted successfully' });
    } catch (error) {
      next(error);
    }
  };
}
