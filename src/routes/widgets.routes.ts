import { Router } from 'express';
import { WidgetsController } from '../controllers/widgets.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/events/:event_id/widgets', WidgetsController.getEventWidgets);

export default router;