import { Router } from 'express';
import { EventController } from '../controllers/event.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Routes
router.get('/', EventController.index);
router.get('/available-theatres', EventController.getAvailableTheatres);
router.get('/:id', EventController.show);
router.post('/', EventController.validateCreate, EventController.create);
router.post('/:id/go-live', EventController.makeLive);
router.put('/:id', EventController.update);
router.delete('/:id', EventController.destroy);

export default router;