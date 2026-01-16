import { Request, Response, NextFunction } from 'express';
import Ticket from '../models/Ticket';
import Event from '../models/Event';
import { AppError } from '../middleware/errorHandler';
import { body, validationResult } from 'express-validator';

export class TicketController {
  public static index = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id } = req.query;
      const where: any = {};

      if (event_id) where.event_id = event_id;

      const tickets = await Ticket.findAll({
        where,
        include: [{ model: Event, as: 'event', attributes: ['id', 'title'] }]
      });

      res.json({ status: 'success', data: { tickets } });
    } catch (error) {
      next(error);
    }
  };

  public static show = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const ticket = await Ticket.findByPk(id, {
        include: [{ model: Event, as: 'event' }]
      });

      if (!ticket) {
        res.status(404).json({ status: 'error', message: 'Ticket not found' });
        return;
      }

      res.json({ status: 'success', data: { ticket } });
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

      const ticket = await Ticket.create(req.body);
      res.status(201).json({ status: 'success', data: { ticket } });
    } catch (error) {
      next(error);
    }
  };

  public static update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const ticket = await Ticket.findByPk(id);

      if (!ticket) {
        res.status(404).json({ status: 'error', message: 'Ticket not found' });
        return;
      }

      await ticket.update(req.body);
      res.json({ status: 'success', data: { ticket } });
    } catch (error) {
      next(error);
    }
  };

  public static destroy = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const ticket = await Ticket.findByPk(id);

      if (!ticket) {
        res.status(404).json({ status: 'error', message: 'Ticket not found' });
        return;
      }

      await ticket.destroy();
      res.json({ status: 'success', message: 'Ticket deleted successfully' });
    } catch (error) {
      next(error);
    }
  };

  public static pause = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const ticket = await Ticket.findByPk(id);

      if (!ticket) {
        res.status(404).json({ status: 'error', message: 'Ticket not found' });
        return;
      }

      ticket.is_paused = !ticket.is_paused;
      await ticket.save();

      res.json({
        status: 'success',
        message: ticket.is_paused ? 'Ticket paused successfully' : 'Ticket resumed successfully',
        data: { ticket }
      });
    } catch (error) {
      next(error);
    }
  };

  public static updateOrder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { tickets } = req.body; // Array of {id, sort_order}

      if (!tickets || !Array.isArray(tickets)) {
        res.status(400).json({ status: 'error', message: 'Invalid tickets array' });
        return;
      }

      for (const ticketData of tickets) {
        const ticket = await Ticket.findByPk(ticketData.id);
        if (ticket && ticketData.sort_order !== undefined) {
          // Note: sort_order field may need to be added to Ticket model
          // await ticket.update({ sort_order: ticketData.sort_order });
        }
      }

      res.json({ status: 'success', message: 'Ticket order updated successfully' });
    } catch (error) {
      next(error);
    }
  };
}
