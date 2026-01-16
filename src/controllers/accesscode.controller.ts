import { Request, Response, NextFunction } from 'express';
import EventAccessCodes from '../models/EventAccessCodes';
import Event from '../models/Event';
import { AppError } from '../middleware/errorHandler';
import { body, validationResult } from 'express-validator';

export class AccessCodeController {
  public static index = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id } = req.params;
      const accessCodes = await EventAccessCodes.findAll({
        where: { event_id: parseInt(event_id) },
        order: [['created_at', 'DESC']]
      });

      res.json({ status: 'success', data: { access_codes: accessCodes } });
    } catch (error) {
      next(error);
    }
  };

  public static create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ status: 'error', errors: errors.array() });
        return;
      }

      const { event_id } = req.params;
      const { code } = req.body;

      const event = await Event.findByPk(event_id);
      if (!event) {
        res.status(404).json({ status: 'error', message: 'Event not found' });
        return;
      }

      // Check for duplicates
      const existing = await EventAccessCodes.findFromCode(code.toUpperCase(), parseInt(event_id));
      if (existing.length > 0) {
        res.status(400).json({ status: 'error', message: 'Access code already exists' });
        return;
      }

      const accessCode = await EventAccessCodes.create({
        event_id: parseInt(event_id),
        code: code.toUpperCase(),
        usage_count: 0
      });

      res.status(201).json({
        status: 'success',
        message: 'Access code created successfully',
        data: { access_code: accessCode }
      });
    } catch (error) {
      next(error);
    }
  };

  public static destroy = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id, code_id } = req.params;

      const accessCode = await EventAccessCodes.findByPk(code_id);
      if (!accessCode || accessCode.event_id !== parseInt(event_id)) {
        res.status(404).json({ status: 'error', message: 'Access code not found' });
        return;
      }

      if (accessCode.usage_count > 0) {
        res.status(400).json({ 
          status: 'error', 
          message: 'Cannot delete access code that has been used' 
        });
        return;
      }

      await accessCode.destroy();
      res.json({ status: 'success', message: 'Access code deleted successfully' });
    } catch (error) {
      next(error);
    }
  };

  public static validateCreate = [
    body('code').trim().notEmpty().withMessage('Access code is required')
  ];
}
