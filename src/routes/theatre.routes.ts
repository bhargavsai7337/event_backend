import { Router } from 'express';
import { TheatreController } from '../controllers/theatre.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', TheatreController.index);
router.get('/:id', TheatreController.show);
router.post('/', TheatreController.create);
router.put('/:id', TheatreController.update);
router.delete('/:id', TheatreController.destroy);
router.get('/available/:startDate/:endDate', TheatreController.getAvailableTheatres);
router.get('/organisers/:organiser_id/export', TheatreController.exportTheatres);
router.post('/:id/toggle-status', TheatreController.toggleStatus);
router.post('/sync-seats', TheatreController.syncSeats);

export default router;