import { Request, Response, NextFunction } from 'express';
import Event from '../models/Event';
import Organiser from '../models/Organiser';

export class PromoteController {
  // Get event promotion data
  public static getPromoteData = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id } = req.params;

      const event = await Event.findByPk(event_id, {
        include: [{ model: Organiser, as: 'organiser' }]
      }) as any;

      if (!event) {
        res.status(404).json({ status: 'error', message: 'Event not found' });
        return;
      }

      const appUrl = process.env.APP_URL || 'http://localhost:3000';
      const eventUrl = `${appUrl}/e/${event_id}`;

      // Generate promotion links and codes
      const promotionData = {
        event_url: eventUrl,
        facebook_link: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(eventUrl)}`,
        twitter_link: `https://twitter.com/intent/tweet?url=${encodeURIComponent(eventUrl)}&text=${encodeURIComponent(event.title)}`,
        linkedin_link: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(eventUrl)}`,
        email_template: `Check out this event: ${event.title}\n${eventUrl}`,
        affiliate_link: eventUrl + '?ref=YOUR_CODE',
        qr_code_url: `${appUrl}/api/qr/${event_id}`, // Would generate QR code
        embed_code: `<iframe src="${eventUrl}/embed" width="100%" height="600"></iframe>`
      };

      res.json({
        status: 'success',
        data: {
          event: {
            id: event.id,
            title: event.title,
            description: event.description
          },
          promotion: promotionData
        }
      });
    } catch (error) {
      next(error);
    }
  };
}
