import { Router } from 'express';
import { MarketingController } from '../controllers/marketing.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/events/:event_id/communications', MarketingController.getCommunicationsList);

export default router;