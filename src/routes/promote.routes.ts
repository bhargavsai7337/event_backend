import { Router } from 'express';
import { PromoteController } from '../controllers/promote.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/events/:event_id/promote', PromoteController.getPromoteData);

export default router;