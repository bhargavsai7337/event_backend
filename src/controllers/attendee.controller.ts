import { Request, Response, NextFunction } from 'express';
import { Op } from 'sequelize';
import Attendee from '../models/Attendee';
import Event from '../models/Event';
import Order from '../models/Order';
import Ticket from '../models/Ticket';
import { AppError } from '../middleware/errorHandler';
import { body, validationResult } from 'express-validator';

export class AttendeeController {
  public static index = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id, order_id } = req.query;
      const where: any = {};

      if (event_id) where.event_id = event_id;
      if (order_id) where.order_id = order_id;

      const attendees = await Attendee.findAll({
        where,
        include: [
          { model: Event, as: 'event', attributes: ['id', 'title'] },
          { model: Order, as: 'order', attributes: ['id', 'order_reference'] },
          { model: Ticket, as: 'ticket', attributes: ['id', 'title', 'price'] }
        ]
      });

      res.json({ status: 'success', data: { attendees } });
    } catch (error) {
      next(error);
    }
  };

  public static show = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const attendee = await Attendee.findByPk(id, {
        include: [
          { model: Event, as: 'event' },
          { model: Order, as: 'order' },
          { model: Ticket, as: 'ticket' }
        ]
      });

      if (!attendee) {
        res.status(404).json({ status: 'error', message: 'Attendee not found' });
        return;
      }

      res.json({ status: 'success', data: { attendee } });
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

      const attendee = await Attendee.create(req.body);
      res.status(201).json({ status: 'success', data: { attendee } });
    } catch (error) {
      next(error);
    }
  };

  public static update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const attendee = await Attendee.findByPk(id);

      if (!attendee) {
        res.status(404).json({ status: 'error', message: 'Attendee not found' });
        return;
      }

      await attendee.update(req.body);
      res.json({ status: 'success', data: { attendee } });
    } catch (error) {
      next(error);
    }
  };

  public static destroy = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const attendee = await Attendee.findByPk(id);

      if (!attendee) {
        res.status(404).json({ status: 'error', message: 'Attendee not found' });
        return;
      }

      await attendee.destroy();
      res.json({ status: 'success', message: 'Attendee deleted successfully' });
    } catch (error) {
      next(error);
    }
  };

  public static checkIn = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const attendee = await Attendee.findByPk(id);

      if (!attendee) {
        res.status(404).json({ status: 'error', message: 'Attendee not found' });
        return;
      }

      attendee.has_arrived = true;
      attendee.arrival_time = new Date();
      await attendee.save();

      res.json({ status: 'success', message: 'Attendee checked in successfully', data: { attendee } });
    } catch (error) {
      next(error);
    }
  };

  public static cancel = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const attendee = await Attendee.findByPk(id, {
        include: [{ model: Order, as: 'order' }, { model: Ticket, as: 'ticket' }]
      }) as any;

      if (!attendee) {
        res.status(404).json({ status: 'error', message: 'Attendee not found' });
        return;
      }

      attendee.is_cancelled = true;
      await attendee.save();

      // Update ticket quantity
      if (attendee.ticket) {
        await attendee.ticket.decrement('quantity_sold');
      }

      res.json({ status: 'success', message: 'Attendee cancelled successfully', data: { attendee } });
    } catch (error) {
      next(error);
    }
  };

  public static exportAttendees = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id } = req.params;
      const { format } = req.query; // csv or xls

      const attendees = await Attendee.findAll({
        where: { event_id: parseInt(event_id), is_cancelled: false },
        include: [
          { model: Ticket, as: 'ticket', attributes: ['id', 'title'] },
          { model: Order, as: 'order', attributes: ['id', 'order_reference'] }
        ]
      });

      const exportService = (await import('../services/export.service')).default;
      const { csv, xls } = await exportService.exportAttendees(attendees);

      if (format === 'xls') {
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=attendees-${event_id}.xlsx`);
        res.send(xls);
      } else {
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename=attendees-${event_id}.csv`);
        res.send(csv);
      }
    } catch (error) {
      next(error);
    }
  };

  public static resendTicket = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const attendee = await Attendee.findByPk(id, {
        include: [{ model: Event, as: 'event' }, { model: Order, as: 'order' }]
      }) as any;

      if (!attendee) {
        res.status(404).json({ status: 'error', message: 'Attendee not found' });
        return;
      }

      const emailService = (await import('../services/email.service')).default;
      await emailService.sendTicketEmail(attendee, attendee.event);

      res.json({ status: 'success', message: 'Ticket email sent successfully' });
    } catch (error) {
      next(error);
    }
  };

  // Invite attendee
  public static inviteAttendee = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ status: 'error', errors: errors.array() });
        return;
      }

      const { event_id } = req.params;
      const { first_name, last_name, email, ticket_id, email_ticket } = req.body;

      const event = await Event.findByPk(event_id);
      const ticket = await Ticket.findByPk(ticket_id);

      if (!event || !ticket) {
        res.status(404).json({ status: 'error', message: 'Event or ticket not found' });
        return;
      }

      // Create order (free ticket)
      const orderReference = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      const order = await Order.create({
        account_id: event.account_id,
        event_id: parseInt(event_id),
        order_status_id: 1, // Complete
        first_name,
        last_name,
        email,
        order_reference: orderReference,
        amount: 0,
        is_deleted: false,
        is_cancelled: false,
        is_refunded: false,
        is_partially_refunded: false,
        is_business: false
      });

      // Create attendee
      const privateRef = Math.floor(100000000 + Math.random() * 900000000);
      const attendeeRef = `ATT-${order.id}-${privateRef.toString().substr(-6)}`;
      
      const attendee = await Attendee.create({
        order_id: order.id,
        event_id: parseInt(event_id),
        ticket_id: parseInt(ticket_id),
        account_id: event.account_id,
        first_name,
        last_name,
        email,
        reference: attendeeRef,
        is_cancelled: false,
        has_arrived: false,
        private_reference_number: privateRef
      });

      // Update ticket quantity
      await ticket.increment('quantity_sold');

      // Send email if requested
      if (email_ticket === '1' || email_ticket === true) {
        const emailService = (await import('../services/email.service')).default;
        await emailService.sendTicketEmail(attendee, event);
      }

      res.status(201).json({
        status: 'success',
        message: 'Attendee invited successfully',
        data: { attendee, order }
      });
    } catch (error) {
      next(error);
    }
  };

  // Import attendees from CSV
  public static importAttendees = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id } = req.params;
      const { ticket_id, email_ticket } = req.body;

      if (!req.file || !('path' in req.file)) {
        res.status(400).json({ status: 'error', message: 'CSV file is required' });
        return;
      }

      const event = await Event.findByPk(event_id);
      const ticket = await Ticket.findByPk(ticket_id);

      if (!event || !ticket) {
        res.status(404).json({ status: 'error', message: 'Event or ticket not found' });
        return;
      }

      // Parse CSV file
      const csv = require('csv-parser');
      const fs = require('fs');
      const results: any[] = [];

      await new Promise((resolve, reject) => {
        fs.createReadStream((req.file as any).path)
          .pipe(csv())
          .on('data', (data: any) => results.push(data))
          .on('end', resolve)
          .on('error', reject);
      });

      const createdAttendees = [];
      const errors = [];

      for (const row of results) {
        try {
          const first_name = row.first_name || row['First Name'] || row.firstName || '';
          const last_name = row.last_name || row['Last Name'] || row.lastName || '';
          const email = row.email || row.Email || '';

          if (!first_name || !email) {
            errors.push(`Row missing required fields: ${JSON.stringify(row)}`);
            continue;
          }

          // Create order
          const orderReference = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
          const order = await Order.create({
            account_id: event.account_id,
            event_id: parseInt(event_id),
            order_status_id: 1,
            first_name,
            last_name,
            email,
            order_reference: orderReference,
            amount: 0,
            is_deleted: false,
            is_cancelled: false,
            is_refunded: false,
            is_partially_refunded: false,
            is_business: false
          });

          // Create attendee
          const privateRef = Math.floor(100000000 + Math.random() * 900000000);
          const attendeeRef = `ATT-${order.id}-${privateRef.toString().substr(-6)}`;
          
          const attendee = await Attendee.create({
            order_id: order.id,
            event_id: parseInt(event_id),
            ticket_id: parseInt(ticket_id),
            account_id: event.account_id,
            first_name,
            last_name,
            email,
            reference: attendeeRef,
            is_cancelled: false,
            has_arrived: false,
            private_reference_number: privateRef
          });

          await ticket.increment('quantity_sold');

          if (email_ticket === '1' || email_ticket === true) {
            const emailService = (await import('../services/email.service')).default;
            await emailService.sendTicketEmail(attendee, event);
          }

          createdAttendees.push(attendee);
        } catch (error: any) {
          errors.push(`Error creating attendee for ${row.email}: ${error.message}`);
        }
      }

      // Clean up uploaded file
      if (req.file && 'path' in req.file) {
        fs.unlinkSync((req.file as any).path);
      }

      res.json({
        status: 'success',
        message: `Imported ${createdAttendees.length} attendees`,
        data: {
          created: createdAttendees.length,
          errors: errors.length,
          error_details: errors
        }
      });
    } catch (error) {
      next(error);
    }
  };

  // Message single attendee
  public static messageAttendee = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ status: 'error', errors: errors.array() });
        return;
      }

      const { id } = req.params;
      const { subject, message, send_copy } = req.body;

      const attendee = await Attendee.findByPk(id, {
        include: [{ model: Event, as: 'event' }]
      }) as any;

      if (!attendee) {
        res.status(404).json({ status: 'error', message: 'Attendee not found' });
        return;
      }

      const emailService = (await import('../services/email.service')).default;
      await emailService.sendEmail({
        to: attendee.email,
        subject: subject,
        html: message
      });

      if (send_copy) {
        // Send copy to organiser
        await emailService.sendEmail({
          to: attendee.event?.organiser?.email || '',
          subject: `Copy: ${subject}`,
          html: `Copy of message sent to ${attendee.email}:<br/><br/>${message}`
        });
      }

      res.json({ status: 'success', message: 'Message sent successfully' });
    } catch (error) {
      next(error);
    }
  };

  // Message multiple attendees
  public static messageAttendees = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ status: 'error', errors: errors.array() });
        return;
      }

      const { event_id } = req.params;
      const { subject, message, recipients, ticket_ids } = req.body;

      const whereClause: any = {
        event_id: parseInt(event_id),
        is_cancelled: false
      };

      if (recipients !== 'all' && ticket_ids && ticket_ids.length > 0) {
        whereClause.ticket_id = { [Op.in]: ticket_ids };
      }

      const attendees = await Attendee.findAll({ where: whereClause });

      const emailService = (await import('../services/email.service')).default;
      let sent = 0;
      const emailErrors: string[] = [];

      for (const attendee of attendees) {
        try {
          await emailService.sendEmail({
            to: attendee.email,
            subject: subject,
            html: message.replace(/\{\{attendee_name\}\}/g, `${attendee.first_name} ${attendee.last_name}`)
          });
          sent++;
        } catch (error: any) {
          emailErrors.push(`Failed to send to ${attendee.email}: ${error.message}`);
        }
      }

      res.json({
        status: 'success',
        message: `Message sent to ${sent} attendees`,
        data: { sent, errors: emailErrors }
      });
    } catch (error) {
      next(error);
    }
  };

  // Print attendees (returns data for printing)
  public static printAttendees = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id } = req.params;

      const attendees = await Attendee.findAll({
        where: {
          event_id: parseInt(event_id),
          is_cancelled: false
        },
        include: [
          { model: Ticket, as: 'ticket', attributes: ['id', 'title'] },
          { model: Order, as: 'order', attributes: ['id', 'order_reference'] }
        ],
        order: [['first_name', 'ASC']]
      });

      res.json({
        status: 'success',
        data: {
          attendees: attendees.map((a: any) => ({
            id: a.id,
            first_name: a.first_name,
            last_name: a.last_name,
            email: a.email,
            reference: a.reference,
            ticket: a.ticket?.title,
            order_reference: a.order?.order_reference
          }))
        }
      });
    } catch (error) {
      next(error);
    }
  };

  public static validateInvite = [
    body('first_name').trim().notEmpty().withMessage('First name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('ticket_id').isInt().withMessage('Valid ticket ID is required')
  ];

  public static validateMessage = [
    body('subject').trim().notEmpty().withMessage('Subject is required'),
    body('message').trim().notEmpty().withMessage('Message is required')
  ];
}
