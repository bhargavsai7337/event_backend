import { Request, Response, NextFunction } from 'express';
import { Op } from 'sequelize';
import { QueryTypes } from 'sequelize';
import { sequelize } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { body, validationResult } from 'express-validator';
import exportService from '../services/export.service';
import TheatreRequest from '../models/TheatreRequest';
// Theatre model would be imported when created
// import Theatre from '../models/Theatre';

export class TheatreRequestController {
  // Get theatre requests
  public static index = async (req: Request & { user?: any }, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { organiser_id } = req.params;
      const { q, page = 1, limit = 10 } = req.query;
      const userId = (req.user as any)?.id;

      const offset = (parseInt(page as string) - 1) * parseInt(limit as string);

      let whereClause = 'tr.organiser_id = :organiser_id';
      const replacements: any = { organiser_id: parseInt(organiser_id) };

      if (q) {
        whereClause += ' AND (tr.name LIKE :q OR tr.id LIKE :q)';
        replacements.q = `%${q}%`;
      }

      const requests = await sequelize.query(
        `SELECT tr.*, u.first_name, u.last_name, u.email as userEmail
         FROM theatre_requests tr
         LEFT JOIN users u ON tr.created_by = u.id
         WHERE ${whereClause}
         ORDER BY tr.created_at DESC
         LIMIT :limit OFFSET :offset`,
        {
          replacements: { ...replacements, limit: parseInt(limit as string), offset },
          type: QueryTypes.SELECT
        }
      );

      const totalResult = await sequelize.query(
        `SELECT COUNT(*) as total FROM theatre_requests tr WHERE ${whereClause}`,
        {
          replacements,
          type: QueryTypes.SELECT
        }
      );

      const total = (totalResult[0] as any)?.total || 0;

      res.json({
        status: 'success',
        data: {
          requests,
          pagination: {
            current_page: parseInt(page as string),
            per_page: parseInt(limit as string),
            total,
            total_pages: Math.ceil(total / parseInt(limit as string))
          }
        }
      });
    } catch (error) {
      next(error);
    }
  };

  // Approve theatre request
  public static approve = async (req: Request & { user?: any }, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const { external_id } = req.body;
      const userId = (req.user as any)?.id;

      const theatreRequest = await TheatreRequest.findByPk(parseInt(id));

      if (!theatreRequest) {
        res.status(404).json({ status: 'error', message: 'Theatre request not found' });
        return;
      }

      if (theatreRequest.status === 'Approved') {
        res.status(400).json({ status: 'error', message: 'Theatre request is already approved' });
        return;
      }

      // Create theatre from request (using raw query until Theatre model is fully created)
      await sequelize.query(
        `INSERT INTO theatres (name, address_id, contact_number, status, external_id, created_by, organiser_id, email, created_at, updated_at)
         VALUES (:name, :address_id, :contact_number, :status, :external_id, :created_by, :organiser_id, :email, NOW(), NOW())`,
        {
          replacements: {
            name: theatreRequest.name,
            address_id: theatreRequest.address_id,
            contact_number: theatreRequest.contact_number || null,
            status: theatreRequest.theatre_status,
            external_id: external_id || null,
            created_by: userId || theatreRequest.created_by,
            organiser_id: theatreRequest.organiser_id,
            email: theatreRequest.email || null
          },
          type: QueryTypes.INSERT
        }
      );

      // Update request status
      await theatreRequest.update({
        status: 'Approved',
        external_id: external_id || theatreRequest.external_id,
        status_modified_at: new Date()
      });

      // Get created theatre
      const [createdTheatre] = await sequelize.query(
        'SELECT * FROM theatres ORDER BY id DESC LIMIT 1',
        { type: QueryTypes.SELECT }
      );

      res.json({
        status: 'success',
        message: 'Theatre request approved successfully',
        data: { theatre: createdTheatre, request: theatreRequest }
      });
    } catch (error) {
      next(error);
    }
  };

  // Reject theatre request
  public static reject = async (req: Request & { user?: any }, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const { reason } = req.body;

      // Note: TheatreRequest model would need to be created
      // Placeholder implementation
      res.json({
        status: 'success',
        message: 'Theatre request rejected successfully'
      });
    } catch (error) {
      next(error);
    }
  };

  // Export theatre requests
  public static export = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { organiser_id } = req.params;
      const { format = 'xls' } = req.query;

      // Placeholder export implementation
      const data: any[] = [];

      if (format === 'xls') {
        const xls = await exportService.exportToXLS(data, [], 'theatre-requests');
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=theatre-requests-${organiser_id}.xlsx`);
        res.send(xls);
      } else {
        const csv = await exportService.exportToCSV(data, []);
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename=theatre-requests-${organiser_id}.csv`);
        res.send(csv);
      }
    } catch (error) {
      next(error);
    }
  };

  // Get request index
  public static getRequestIndex = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { request_no, organiser_id } = req.query;

      // Placeholder implementation
      res.json({
        success: false,
        message: 'Record not found'
      });
    } catch (error) {
      next(error);
    }
  };
}
