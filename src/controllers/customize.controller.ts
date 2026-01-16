import { Request, Response, NextFunction } from 'express';
import Event from '../models/Event';
import { body, validationResult } from 'express-validator';
import { AppError } from '../middleware/errorHandler';

export class CustomizeController {
  // Get event customization settings
  public static getEventCustomization = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id } = req.params;
      const event = await Event.findByPk(event_id);

      if (!event) {
        res.status(404).json({ status: 'error', message: 'Event not found' });
        return;
      }

      res.json({
        status: 'success',
        data: {
          event: {
            bg_type: event.bg_type,
            bg_color: event.bg_color,
            bg_image_path: event.bg_image_path,
            // Add other customization fields
          }
        }
      });
    } catch (error) {
      next(error);
    }
  };

  // Update event design
  public static updateEventDesign = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id } = req.params;
      const { bg_type, bg_color, bg_image_path } = req.body;

      const event = await Event.findByPk(event_id);
      if (!event) {
        res.status(404).json({ status: 'error', message: 'Event not found' });
        return;
      }

      await event.update({
        bg_type: bg_type || event.bg_type,
        bg_color: bg_color || event.bg_color,
        bg_image_path: bg_image_path || event.bg_image_path
      });

      res.json({
        status: 'success',
        message: 'Event design updated successfully',
        data: { event }
      });
    } catch (error) {
      next(error);
    }
  };

  // Update ticket design
  public static updateTicketDesign = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id } = req.params;
      const {
        ticket_border_color,
        ticket_bg_color,
        ticket_text_color,
        ticket_sub_text_color,
        is_1d_barcode_enabled
      } = req.body;

      const event = await Event.findByPk(event_id);
      if (!event) {
        res.status(404).json({ status: 'error', message: 'Event not found' });
        return;
      }

      // Note: These fields may need to be added to Event model
      // For now, this is a placeholder structure
      const updateData: any = {};
      if (ticket_border_color) updateData.ticket_border_color = ticket_border_color;
      if (ticket_bg_color) updateData.ticket_bg_color = ticket_bg_color;
      if (ticket_text_color) updateData.ticket_text_color = ticket_text_color;
      if (ticket_sub_text_color) updateData.ticket_sub_text_color = ticket_sub_text_color;
      if (is_1d_barcode_enabled !== undefined) updateData.is_1d_barcode_enabled = is_1d_barcode_enabled;

      await event.update(updateData);

      res.json({
        status: 'success',
        message: 'Ticket design updated successfully',
        data: { event }
      });
    } catch (error) {
      next(error);
    }
  };

  // Update event fees
  public static updateEventFees = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id } = req.params;
      const { organiser_fee_fixed, organiser_fee_percentage } = req.body;

      const event = await Event.findByPk(event_id);
      if (!event) {
        res.status(404).json({ status: 'error', message: 'Event not found' });
        return;
      }

      await event.update({
        organiser_fee_fixed: organiser_fee_fixed !== undefined ? organiser_fee_fixed : event.organiser_fee_fixed,
        organiser_fee_percentage: organiser_fee_percentage !== undefined ? organiser_fee_percentage : event.organiser_fee_percentage
      });

      res.json({
        status: 'success',
        message: 'Event fees updated successfully',
        data: { event }
      });
    } catch (error) {
      next(error);
    }
  };

  // Update social settings
  public static updateSocialSettings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id } = req.params;
      const {
        social_share_text,
        social_show_facebook,
        social_show_twitter,
        social_show_linkedin,
        social_show_email,
        social_show_whatsapp
      } = req.body;

      const event = await Event.findByPk(event_id);
      if (!event) {
        res.status(404).json({ status: 'error', message: 'Event not found' });
        return;
      }

      // Note: These fields may need to be added to Event model
      // This is a placeholder structure
      const updateData: any = {};
      if (social_share_text !== undefined) updateData.social_share_text = social_share_text;
      if (social_show_facebook !== undefined) updateData.social_show_facebook = social_show_facebook;
      if (social_show_twitter !== undefined) updateData.social_show_twitter = social_show_twitter;
      if (social_show_linkedin !== undefined) updateData.social_show_linkedin = social_show_linkedin;
      if (social_show_email !== undefined) updateData.social_show_email = social_show_email;
      if (social_show_whatsapp !== undefined) updateData.social_show_whatsapp = social_show_whatsapp;

      await event.update(updateData);

      res.json({
        status: 'success',
        message: 'Social settings updated successfully',
        data: { event }
      });
    } catch (error) {
      next(error);
    }
  };
}
