import { Request, Response, NextFunction } from 'express';
import Organiser from '../models/Organiser';
import { body, validationResult } from 'express-validator';

export class OrganiserCustomizeController {
  public static getCustomization = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { organiser_id } = req.params;

      const organiser = await Organiser.findByPk(organiser_id);

      if (!organiser) {
        res.status(404).json({ status: 'error', message: 'Organiser not found' });
        return;
      }

      res.json({
        status: 'success',
        data: {
          organiser: {
            id: organiser.id,
            name: organiser.name,
            about: organiser.about,
            email: organiser.email,
            phone: organiser.phone,
            logo_path: organiser.logo_path,
            facebook: organiser.facebook,
            twitter: organiser.twitter
          }
        }
      });
    } catch (error) {
      next(error);
    }
  };

  public static updateOrganiser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { organiser_id } = req.params;
      const organiser = await Organiser.findByPk(organiser_id);

      if (!organiser) {
        res.status(404).json({ status: 'error', message: 'Organiser not found' });
        return;
      }

      const { name, about, email, phone, facebook, twitter } = req.body;

      await organiser.update({
        name: name || organiser.name,
        about: about || organiser.about,
        email: email || organiser.email,
        phone: phone || organiser.phone,
        facebook: facebook !== undefined ? facebook : organiser.facebook,
        twitter: twitter !== undefined ? twitter : organiser.twitter
      });

      res.json({
        status: 'success',
        message: 'Organiser updated successfully',
        data: { organiser }
      });
    } catch (error) {
      next(error);
    }
  };
}
