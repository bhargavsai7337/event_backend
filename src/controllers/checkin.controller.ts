import { Request, Response, NextFunction } from 'express';
import { Op } from 'sequelize';
import moment from 'moment';
import Attendee from '../models/Attendee';
import Event from '../models/Event';
import Ticket from '../models/Ticket';
import Order from '../models/Order';
import { AppError } from '../middleware/errorHandler';

export class CheckInController {
  // Get check-in interface data
  public static getCheckIn = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id } = req.params;

      const event = await Event.findByPk(event_id);
      if (!event) {
        res.status(404).json({ status: 'error', message: 'Event not found' });
        return;
      }

      const attendeesList = await Attendee.findAll({
        where: {
          event_id: parseInt(event_id),
          is_cancelled: false
        },
        include: [
          { model: Ticket, as: 'ticket', attributes: ['id', 'title'] },
          { model: Order, as: 'order', attributes: ['id', 'order_reference', 'is_payment_received'] }
        ]
      }) as any;

      const checkInCount = attendeesList.filter((a: any) => a.has_arrived).length;

      res.json({
        status: 'success',
        data: {
          event: {
            id: event.id,
            title: event.title
          },
          attendees_count: attendeesList.length,
          checked_in_count: checkInCount,
          check_in_rate: attendeesList.length > 0 ? (checkInCount / attendeesList.length) * 100 : 0
        }
      });
    } catch (error) {
      next(error);
    }
  };

  // Search attendees for check-in
  public static searchAttendees = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id } = req.params;
      const { q } = req.query;

      if (!q || (q as string).trim().length === 0) {
        res.json({ status: 'success', data: { attendees: [] } });
        return;
      }

      const searchQuery = `%${q}%`;
      const whereClause: any = {
        event_id: parseInt(event_id),
        is_cancelled: false,
        [Op.or]: [
          { first_name: { [Op.like]: searchQuery } },
          { last_name: { [Op.like]: searchQuery } },
          { email: { [Op.like]: searchQuery } },
          { reference: { [Op.like]: searchQuery } }
        ]
      };

      // Add numeric search if query is a number
      if (!isNaN(Number(q))) {
        whereClause[Op.or].push({ private_reference_number: Number(q) });
      }

      const attendeesList = await Attendee.findAll({
        where: whereClause,
        include: [
          {
            model: Ticket,
            as: 'ticket',
            attributes: ['id', 'title']
          },
          {
            model: Order,
            as: 'order',
            attributes: ['id', 'order_reference', 'is_payment_received']
          }
        ] as any,
        limit: 20
      });

      res.json({
        status: 'success',
        data: {
          attendees: attendeesList.map((attendee: any) => ({
            id: attendee.id,
            first_name: attendee.first_name,
            last_name: attendee.last_name,
            email: attendee.email,
            reference: attendee.reference,
            private_reference_number: attendee.private_reference_number,
            has_arrived: attendee.has_arrived,
            arrival_time: attendee.arrival_time,
            ticket: attendee.ticket?.title,
            order_reference: attendee.order?.order_reference
          }))
        }
      });
    } catch (error) {
      next(error);
    }
  };

  // QR code check-in
  public static qrCodeCheckIn = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id } = req.params;
      const { reference } = req.body; // QR code contains attendee reference

      if (!reference) {
        res.status(400).json({ status: 'error', message: 'Reference is required' });
        return;
      }

      const attendee = await Attendee.findOne({
        where: {
          event_id: parseInt(event_id),
          [Op.or]: [
            { reference },
            { private_reference_number: reference }
          ],
          is_cancelled: false
        }
      });

      if (!attendee) {
        res.status(404).json({ status: 'error', message: 'Attendee not found' });
        return;
      }

      if (attendee.has_arrived) {
        res.json({
          status: 'info',
          message: 'Attendee already checked in',
          data: { attendee }
        });
        return;
      }

      attendee.has_arrived = true;
      attendee.arrival_time = new Date();
      await attendee.save();

      res.json({
        status: 'success',
        message: 'Attendee checked in successfully',
        data: { attendee }
      });
    } catch (error) {
      next(error);
    }
  };

  // Confirm order tickets check-in (bulk)
  public static confirmOrderTickets = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id, order_id } = req.params;

      const attendees = await Attendee.findAll({
        where: {
          event_id: parseInt(event_id),
          order_id: parseInt(order_id),
          is_cancelled: false
        }
      });

      if (attendees.length === 0) {
        res.status(404).json({ status: 'error', message: 'No attendees found for this order' });
        return;
      }

      const checkInTime = new Date();
      for (const attendee of attendees) {
        if (!attendee.has_arrived) {
          attendee.has_arrived = true;
          attendee.arrival_time = checkInTime;
          await attendee.save();
        }
      }

      res.json({
        status: 'success',
        message: `${attendees.length} attendees checked in successfully`,
        data: { attendees_count: attendees.length }
      });
    } catch (error) {
      next(error);
    }
  };
}
