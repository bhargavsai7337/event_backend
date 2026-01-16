import { Request, Response, NextFunction } from 'express';
import Event from '../models/Event';

export class WidgetsController {
  // Get event widgets (embed codes)
  public static getEventWidgets = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id } = req.params;

      const event = await Event.findByPk(event_id);
      if (!event) {
        res.status(404).json({ status: 'error', message: 'Event not found' });
        return;
      }

      const appUrl = process.env.APP_URL || 'http://localhost:3000';
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3001';

      // Generate widget embed codes
      const widgets = {
        checkout_widget: {
          name: 'Checkout Widget',
          code: `<iframe src="${appUrl}/e/${event_id}" width="100%" height="600" frameborder="0"></iframe>`,
          description: 'Embed event checkout page'
        },
        event_widget: {
          name: 'Event Widget',
          code: `<script src="${frontendUrl}/widget.js?event=${event_id}"></script>`,
          description: 'Embed event details widget'
        },
        ticket_widget: {
          name: 'Ticket Widget',
          code: `<div id="event-widget-${event_id}" data-event-id="${event_id}"></div><script>/* Widget JS */</script>`,
          description: 'Embed ticket selection widget'
        }
      };

      res.json({
        status: 'success',
        data: {
          event: {
            id: event.id,
            title: event.title
          },
          widgets
        }
      });
    } catch (error) {
      next(error);
    }
  };
}
