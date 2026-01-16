import { Request, Response, NextFunction } from 'express';
import { Op } from 'sequelize';
import Organiser from '../models/Organiser';
import Event from '../models/Event';

export class OrganiserEventsController {
  public static getEvents = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { organiser_id } = req.params;
      const { status } = req.query; // upcoming, past, all

      const organiser = await Organiser.findByPk(organiser_id);
      if (!organiser) {
        res.status(404).json({ status: 'error', message: 'Organiser not found' });
        return;
      }

      const where: any = { organiser_id: parseInt(organiser_id) };

      if (status === 'upcoming') {
        where.end_date = { [Op.gte]: new Date() };
      } else if (status === 'past') {
        where.end_date = { [Op.lt]: new Date() };
      }

      const events = await Event.findAll({
        where,
        include: [
          { model: Organiser, as: 'organiser', attributes: ['id', 'name'] }
        ],
        order: [['start_date', 'DESC']]
      });

      res.json({
        status: 'success',
        data: { events }
      });
    } catch (error) {
      next(error);
    }
  };
}
