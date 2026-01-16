import { Request, Response, NextFunction } from 'express';
import { AppError } from '../middleware/errorHandler';
import { body, validationResult } from 'express-validator';
import TheatreSeat from '../models/TheatreSeat';

export class TheatreSeatsController {
  // Create theatre seats
  public static createSeats = async (req: Request & { user?: any }, res: Response, next: NextFunction): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ status: 'error', errors: errors.array() });
        return;
      }

      const { theatre_id, seats } = req.body;
      const userId = (req.user as any)?.id;

      if (!seats || !Array.isArray(seats)) {
        res.status(400).json({ status: 'error', message: 'Seats array is required' });
        return;
      }

      const createdSeats = [];

      for (const seat of seats) {
        const seatNo = `Section ${seat.section}-${seat.row}-${seat.seat_no}`;
        const seatData = await TheatreSeat.create({
          theatre_id: parseInt(theatre_id),
          seat_no: seatNo,
          is_wheel_chair: seat.seat_no?.toLowerCase().includes('w') || false,
          created_by: userId || 1
        });
        createdSeats.push(seatData);
      }

      res.status(201).json({
        status: 'success',
        message: `Successfully created ${createdSeats.length} seats`,
        data: { seats: createdSeats }
      });
    } catch (error) {
      next(error);
    }
  };

  public static validateCreate = [
    body('theatre_id').isInt().withMessage('Theatre ID is required'),
    body('seats').isArray().withMessage('Seats array is required')
  ];
}
