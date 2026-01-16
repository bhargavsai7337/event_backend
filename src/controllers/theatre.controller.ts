import { Request, Response, NextFunction } from 'express';
import { sequelize } from '../config/database';
import { QueryTypes } from 'sequelize';
import { AppError } from '../middleware/errorHandler';

export class TheatreController {
  public static index = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // This would use a Theatre model when created
      const theatres = await sequelize.query(
        'SELECT * FROM theatres WHERE deleted_at IS NULL',
        { type: QueryTypes.SELECT }
      );

      res.json({ status: 'success', data: { theatres } });
    } catch (error) {
      next(error);
    }
  };

  public static show = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const theatres = await sequelize.query(
        'SELECT * FROM theatres WHERE id = :id AND deleted_at IS NULL',
        {
          replacements: { id },
          type: QueryTypes.SELECT
        }
      );

      if (theatres.length === 0) {
        res.status(404).json({ status: 'error', message: 'Theatre not found' });
        return;
      }

      res.json({ status: 'success', data: { theatre: theatres[0] } });
    } catch (error) {
      next(error);
    }
  };

  public static getAvailableTheatres = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { startDate, endDate } = req.params;
      const { organiser_id } = req.query;

      // Query to get available theatres based on date range and existing events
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
          replacements: { startDate, endDate, organiser_id },
          type: QueryTypes.SELECT
        }
      );

      if (theatres.length === 0) {
        res.json({ status: 'error', message: 'No theatres available.', theatres: [] });
        return;
      }

      res.json({ status: 'success', theatres });
    } catch (error) {
      next(error);
    }
  };

  public static create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Placeholder for theatre creation
      res.status(501).json({ status: 'error', message: 'Not implemented yet' });
    } catch (error) {
      next(error);
    }
  };

  public static update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      res.status(501).json({ status: 'error', message: 'Not implemented yet' });
    } catch (error) {
      next(error);
    }
  };

  public static destroy = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      res.status(501).json({ status: 'error', message: 'Not implemented yet' });
    } catch (error) {
      next(error);
    }
  };

  // Export theatres
  public static exportTheatres = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { organiser_id } = req.params;
      const { format = 'xls' } = req.query;

      const theatres = await sequelize.query(
        'SELECT * FROM theatres WHERE organiser_id = :organiser_id AND deleted_at IS NULL',
        {
          replacements: { organiser_id },
          type: QueryTypes.SELECT
        }
      );

      const exportService = (await import('../services/export.service')).default;

      if (format === 'xls') {
        const xls = await exportService.exportToXLS(
          theatres as any[],
          ['id', 'name', 'contact_number', 'email', 'status'],
          'theatres'
        );
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=theatres-${organiser_id}.xlsx`);
        res.send(xls);
      } else {
        const csv = await exportService.exportToCSV(theatres as any[], [
          { label: 'ID', value: 'id' },
          { label: 'Name', value: 'name' },
          { label: 'Contact', value: 'contact_number' },
          { label: 'Email', value: 'email' },
          { label: 'Status', value: 'status' }
        ]);
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename=theatres-${organiser_id}.csv`);
        res.send(csv);
      }
    } catch (error) {
      next(error);
    }
  };

  // Toggle theatre status
  public static toggleStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      await sequelize.query(
        `UPDATE theatres SET status = CASE WHEN status = 'active' THEN 'inactive' ELSE 'active' END WHERE id = :id`,
        {
          replacements: { id },
          type: QueryTypes.UPDATE
        }
      );

      res.json({
        status: 'success',
        message: 'Theatre status updated successfully'
      });
    } catch (error) {
      next(error);
    }
  };

  // Sync seats from seat.io
  public static syncSeats = async (req: Request & { user?: any }, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { theatre_id } = req.body;
      const userId = (req.user as any)?.id;

      // Get theatre
      const theatreResult = await sequelize.query(
        'SELECT * FROM theatres WHERE id = :theatre_id',
        {
          replacements: { theatre_id },
          type: QueryTypes.SELECT
        }
      );

      if (theatreResult.length === 0) {
        res.status(404).json({ status: 'error', message: 'Theatre not found' });
        return;
      }

      const theatre = theatreResult[0] as any;

      if (!theatre.external_id) {
        res.status(400).json({ status: 'error', message: 'Theatre external ID (chart key) not set' });
        return;
      }

      // Get Seats.io credentials from config
      const seatsIOUsername = process.env.SEATSIO_USERNAME || '';
      const seatsIOPassword = process.env.SEATSIO_PASSWORD || '';
      const seatsIORegion = process.env.SEATSIO_REGION || 'sa';

      if (!seatsIOUsername || !seatsIOPassword) {
        res.status(400).json({ status: 'error', message: 'Seats.io credentials not configured' });
        return;
      }

      // Import SeatsIOService
      const SeatsIOService = (await import('../services/seatsio.service')).SeatsIOService;
      const seatsIOService = new SeatsIOService({
        region: seatsIORegion,
        username: seatsIOUsername,
        password: seatsIOPassword
      });

      // Get seats from Seats.io
      const seatsData = await seatsIOService.getSeatsBySection(theatre.external_id);

      if (!seatsData || Object.keys(seatsData).length === 0) {
        res.json({ status: 'error', message: 'No seat data found' });
        return;
      }

      // Extract all seat labels
      const allLabels: string[] = [];
      for (const section in seatsData) {
        const seats = seatsData[section];
        if (Array.isArray(seats)) {
          seats.forEach((seat: any) => {
            if (seat.label) {
              allLabels.push(seat.label);
            }
          });
        }
      }

      // Import TheatreSeat model
      const TheatreSeat = (await import('../models/TheatreSeat')).default;

      let seatsCreated = 0;
      for (const seatNo of allLabels) {
        if (!seatNo) continue;

        // Check if seat already exists
        const existingSeats = await sequelize.query(
          'SELECT id FROM theatre_seats WHERE theatre_id = :theatre_id AND seat_no = :seat_no',
          {
            replacements: { theatre_id, seat_no: seatNo },
            type: QueryTypes.SELECT
          }
        );

        if (existingSeats.length === 0) {
          try {
            await TheatreSeat.create({
              theatre_id: parseInt(theatre_id),
              seat_no: seatNo,
              is_wheel_chair: seatNo.toLowerCase().includes('w'),
              created_by: userId || 1
            });
            seatsCreated++;
          } catch (error: any) {
            console.error(`Failed to insert seat ${seatNo}:`, error.message);
          }
        }
      }

      // Update theatre sync time
      await sequelize.query(
        'UPDATE theatres SET seats_last_sync_at = NOW() WHERE id = :theatre_id',
        {
          replacements: { theatre_id },
          type: QueryTypes.UPDATE
        }
      );

      res.json({
        status: 'success',
        message: `Seats synced successfully`,
        data: {
          seats_synced: seatsCreated,
          total_seats: allLabels.length
        }
      });
    } catch (error: any) {
      next(error);
    }
  };
}
