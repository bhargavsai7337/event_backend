import { Router } from 'express';
import { OrganiserEventsController } from '../controllers/organiser-events.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/organisers/:organiser_id/events', OrganiserEventsController.getEvents);

export default router;