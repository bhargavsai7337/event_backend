import { Request, Response, NextFunction } from 'express';
import { Op } from 'sequelize';
import Event from '../models/Event';
import Organiser from '../models/Organiser';
import Ticket from '../models/Ticket';
import { AppError } from '../middleware/errorHandler';
import { body, query, validationResult } from 'express-validator';
import moment from 'moment';

export class EventController {
  // Get all events (paginated)
  public static index = async (req: Request & { user?: any }, res: Response, next: NextFunction): Promise<void> => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = (page - 1) * limit;
      const accountId = req.user?.account_id;

      const where: any = {};
      if (accountId) {
        where.account_id = accountId;
      }

      const { count, rows: events } = await Event.findAndCountAll({
        where,
        limit,
        offset,
        include: [
          {
            model: Organiser,
            as: 'organiser',
            attributes: ['id', 'name', 'email']
          }
        ],
        order: [['created_at', 'DESC']]
      });

      res.json({
        status: 'success',
        data: {
          events,
          pagination: {
            current_page: page,
            per_page: limit,
            total: count,
            total_pages: Math.ceil(count / limit)
          }
        }
      });
    } catch (error) {
      next(error);
    }
  };

  // Get single event
  public static show = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      const event = await Event.findByPk(id, {
        include: [
          {
            model: Organiser,
            as: 'organiser',
            attributes: ['id', 'name', 'email', 'logo_path']
          },
          {
            model: Ticket,
            as: 'tickets',
            where: { deleted_at: null },
            required: false
          }
        ]
      });

      if (!event) {
        res.status(404).json({ status: 'error', message: 'Event not found' });
        return;
      }

      res.json({
        status: 'success',
        data: { event }
      });
    } catch (error) {
      next(error);
    }
  };

  // Create event
  public static create = async (req: Request & { user?: any }, res: Response, next: NextFunction): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ status: 'error', errors: errors.array() });
        return;
      }

      const {
        title,
        description,
        start_date,
        end_date,
        organiser_id,
        venue_name,
        location_address_line_1,
        location_address_line_2,
        location_state,
        location_post_code,
        location_country,
        location_lat,
        location_long,
        location_address,
        location_google_place_id,
        place_id,
        theatre_id,
        event_seating_enable
      } = req.body;

      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      // Determine if using auto-filled address or manual
      const is_auto_address = !!place_id;

      const eventData: any = {
        title,
        description,
        start_date: new Date(start_date),
        end_date: new Date(end_date),
        organiser_id,
        account_id: req.user.account_id,
        user_id: req.user.id,
        bg_type: 'image',
        bg_color: '#1ab394',
        location_is_manual: !is_auto_address,
        event_seating_enable: event_seating_enable || false,
        sales_volume: 0,
        organiser_fees_volume: 0,
        organiser_fee_fixed: 0,
        organiser_fee_percentage: 0,
        is_live: false,
        social_show_facebook: true,
        social_show_twitter: true,
        social_show_linkedin: true,
        social_show_email: true,
        social_show_whatsapp: true,
        enable_offline_payments: false,
        is_1d_barcode_enabled: false,
        checkout_timeout_after: 8
      };

      if (is_auto_address) {
        // Google auto-filled address
        eventData.venue_name = req.body.name;
        eventData.venue_name_full = req.body.venue_name_full;
        eventData.location_lat = location_lat;
        eventData.location_long = location_long;
        eventData.location_address = location_address || req.body.formatted_address;
        eventData.location_country = location_country || req.body.country;
        eventData.location_country_code = req.body.country_short;
        eventData.location_state = location_state || req.body.administrative_area_level_1;
        eventData.location_address_line_1 = location_address_line_1 || req.body.route;
        eventData.location_address_line_2 = location_address_line_2 || req.body.locality;
        eventData.location_post_code = location_post_code || req.body.postal_code;
        eventData.location_street_number = req.body.street_number;
        eventData.location_google_place_id = location_google_place_id || place_id;
      } else {
        // Manually entered address
        eventData.venue_name = venue_name;
        eventData.location_address_line_1 = location_address_line_1;
        eventData.location_address_line_2 = location_address_line_2;
        eventData.location_state = location_state;
        eventData.location_post_code = location_post_code;
        eventData.location_country = location_country;
      }

      if (theatre_id) {
        eventData.theatre_id = theatre_id;
      }

      const event = await Event.create(eventData);

      res.status(201).json({
        status: 'success',
        message: 'Event created successfully',
        data: { event }
      });
    } catch (error) {
      next(error);
    }
  };

  // Update event
  public static update = async (req: Request & { user?: any }, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const event = await Event.findByPk(id);
      if (!event) {
        res.status(404).json({ status: 'error', message: 'Event not found' });
        return;
      }

      // Check ownership
      if (req.user && event.account_id !== req.user.account_id) {
        throw new AppError('Unauthorized', 403);
      }

      await event.update(updateData);

      res.json({
        status: 'success',
        message: 'Event updated successfully',
        data: { event }
      });
    } catch (error) {
      next(error);
    }
  };

  // Delete event
  public static destroy = async (req: Request & { user?: any }, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      const event = await Event.findByPk(id);
      if (!event) {
        res.status(404).json({ status: 'error', message: 'Event not found' });
        return;
      }

      // Check ownership
      if (req.user && event.account_id !== req.user.account_id) {
        throw new AppError('Unauthorized', 403);
      }

      await event.destroy();

      res.json({
        status: 'success',
        message: 'Event deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  };

  // Make event live
  public static makeLive = async (req: Request & { user?: any }, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      const event = await Event.findByPk(id);
      if (!event) {
        res.status(404).json({ status: 'error', message: 'Event not found' });
        return;
      }

      event.is_live = true;
      await event.save();

      res.json({
        status: 'success',
        message: 'Event is now live',
        data: { event }
      });
    } catch (error) {
      next(error);
    }
  };

  // Get available theatres
  public static getAvailableTheatres = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { start_date, end_date, organiser_id } = req.query;

      if (!start_date || !end_date || !organiser_id) {
        res.status(400).json({ status: 'error', message: 'start_date, end_date, and organiser_id are required' });
        return;
      }

      // This uses raw SQL similar to Laravel - would need Theatre model
      const { sequelize } = await import('../config/database');
      const { QueryTypes } = require('sequelize');

      const theatres = await sequelize.query(
        `SELECT 
          theatres.name, 
          theatres.id,
          CASE 
            WHEN COUNT(events.id) > 0 THEN 'busy' 
            ELSE 'available' 
          END as status
        FROM theatres
        LEFT JOIN event_additional_details ON theatres.id = event_additional_details.theatre_id
        LEFT JOIN events ON event_additional_details.event_id = events.id
          AND events.start_date < :endDate 
          AND events.end_date > :startDate
          AND events.deleted_at IS NULL
        WHERE theatres.organiser_id = :organiser_id
          AND theatres.status = 'active'
          AND theatres.deleted_at IS NULL
        GROUP BY theatres.id, theatres.name`,
        {
          replacements: { startDate: start_date, endDate: end_date, organiser_id },
          type: QueryTypes.SELECT
        }
      );

      const theatresList = theatres as any[];
      if (theatresList.length === 0) {
        res.json({ status: 'error', message: 'No theatres available.', theatres: [] });
        return;
      }

      res.json({ status: 'success', theatres: theatresList });
    } catch (error) {
      next(error);
    }
  };

  // Validation rules
  public static validateCreate = [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('start_date').isISO8601().withMessage('Valid start date is required'),
    body('end_date').isISO8601().withMessage('Valid end date is required'),
    body('organiser_id').isInt().withMessage('Valid organiser ID is required')
  ];
}
