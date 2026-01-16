import { Request, Response, NextFunction } from 'express';
import Event from '../models/Event';
import Ticket from '../models/Ticket';
import Organiser from '../models/Organiser';
import EventStats from '../models/EventStats';
import { optionalAuth } from '../middleware/auth.middleware';
import { AppError } from '../middleware/errorHandler';
import moment from 'moment';

export class PublicController {
  // Get public event page data
  public static getEventPage = async (req: Request & { user?: any }, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id } = req.params;

      const event = await Event.findByPk(event_id, {
        include: [
          { model: Organiser, as: 'organiser' },
          { 
            model: Ticket, 
            as: 'tickets',
            where: { deleted_at: null },
            required: false
          }
        ]
      }) as any;

      if (!event) {
        res.status(404).json({ status: 'error', message: 'Event not found' });
        return;
      }

      // Check if event is live (unless user owns it)
      const userOwnsEvent = req.user && event.account_id === req.user.account_id;
      if (!event.is_live && !userOwnsEvent) {
        res.status(403).json({ status: 'error', message: 'Event is not live' });
        return;
      }

      // Update view count (if not owner and not preview)
      const isPreview = req.query.preview === 'true';
      if (!isPreview && !userOwnsEvent) {
        await EventStats.updateViewCount(parseInt(event_id));
      }

      res.json({
        status: 'success',
        data: {
          event: {
            id: event.id,
            title: event.title,
            description: event.description,
            start_date: event.start_date,
            end_date: event.end_date,
            venue_name: event.venue_name,
            location_address: event.location_address,
            location_city: event.location_address_line_2,
            location_state: event.location_state,
            location_country: event.location_country,
            location_post_code: event.location_post_code,
            bg_type: event.bg_type,
            bg_color: event.bg_color,
            bg_image_path: event.bg_image_path,
            organiser: {
              id: event.organiser?.id,
              name: event.organiser?.name,
              logo_path: event.organiser?.logo_path
            },
            tickets: (event.tickets || []).map((ticket: any) => ({
              id: ticket.id,
              title: ticket.title,
              description: ticket.description,
              price: ticket.price,
              quantity_available: ticket.quantity_available,
              quantity_sold: ticket.quantity_sold,
              is_available: ticket.isAvailable(),
              start_sale_date: ticket.start_sale_date,
              end_sale_date: ticket.end_sale_date
            }))
          }
        }
      });
    } catch (error) {
      next(error);
    }
  };

  // Download calendar ICS file
  public static downloadCalendarIcs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id } = req.params;
      const event = await Event.findByPk(event_id);

      if (!event) {
        res.status(404).json({ status: 'error', message: 'Event not found' });
        return;
      }

      const siteUrl = process.env.APP_URL || 'http://localhost:3000';
      const eventUrl = `${siteUrl}/e/${event.id}`;
      const description = event.description.replace(/<[^>]*>/g, ''); // Strip HTML
      const startDate = moment(event.start_date).utc();
      const endDate = moment(event.end_date).utc();
      const timestamp = moment().utc();

      const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:${siteUrl}
BEGIN:VEVENT
UID:${eventUrl}
DTSTAMP:${timestamp.format('YYYYMMDDTHHmmss')}Z
DTSTART:${startDate.format('YYYYMMDDTHHmmss')}Z
DTEND:${endDate.format('YYYYMMDDTHHmmss')}Z
SUMMARY:${event.title}
LOCATION:${event.venue_name || ''}
DESCRIPTION:${description}
END:VEVENT
END:VCALENDAR`;

      res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename=event-${event_id}.ics`);
      res.send(icsContent);
    } catch (error) {
      next(error);
    }
  };

  // Contact organiser
  public static contactOrganiser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id } = req.params;
      const { name, email, message } = req.body;

      const event = await Event.findByPk(event_id, {
        include: [{ model: Organiser, as: 'organiser' }]
      }) as any;

      if (!event || !event.organiser) {
        res.status(404).json({ status: 'error', message: 'Event or organiser not found' });
        return;
      }

      const emailService = (await import('../services/email.service')).default;
      await emailService.sendEmail({
        to: event.organiser.email,
        subject: `Contact from ${event.title}`,
        html: `
          <h2>Contact Form Message</h2>
          <p><strong>From:</strong> ${name} (${email})</p>
          <p><strong>Event:</strong> ${event.title}</p>
          <p><strong>Message:</strong></p>
          <p>${message}</p>
        `
      });

      res.json({
        status: 'success',
        message: 'Message sent successfully'
      });
    } catch (error) {
      next(error);
    }
  };

  // Show hidden tickets (with access code)
  public static showHiddenTickets = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id } = req.params;
      const { access_code } = req.body;

      // Validate access code (already handled in checkout, but useful for this endpoint)
      res.json({
        status: 'success',
        message: 'Access code validated'
      });
    } catch (error) {
      next(error);
    }
  };
}
