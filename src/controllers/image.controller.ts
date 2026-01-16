import { Request, Response, NextFunction } from 'express';
import { uploadSingle } from '../middleware/upload.middleware';
import { AppError } from '../middleware/errorHandler';
import sharp from 'sharp';
import * as path from 'path';
import * as fs from 'fs';

export class ImageController {
  public static uploadEventImage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    uploadSingle('event_image')(req, res, async (err) => {
      if (err) {
        return next(err);
      }

      if (!req.file) {
        return next(new AppError('No file uploaded', 400));
      }

      try {
        const filePath = req.file.path;
        const filename = path.basename(filePath);

        // Resize image if needed
        await sharp(filePath)
          .resize(1200, 800, { fit: 'inside', withoutEnlargement: true })
          .jpeg({ quality: 85 })
          .toFile(filePath.replace(path.extname(filePath), '.jpg'));

        // Delete original if converted
        if (path.extname(filePath) !== '.jpg') {
          fs.unlinkSync(filePath);
        }

        res.json({
          status: 'success',
          message: 'Image uploaded successfully',
          data: {
            image_path: `uploads/${filename}`,
            image_url: `${process.env.APP_URL}/uploads/${filename}`
          }
        });
      } catch (error: any) {
        return next(new AppError(`Image processing error: ${error.message}`, 500));
      }
    });
  };
}
