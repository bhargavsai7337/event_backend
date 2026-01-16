import { Router } from 'express';
import { AccessCodeController } from '../controllers/accesscode.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/events/:event_id/access-codes', AccessCodeController.index);
router.post('/events/:event_id/access-codes', AccessCodeController.validateCreate, AccessCodeController.create);
router.delete('/events/:event_id/access-codes/:code_id', AccessCodeController.destroy);

export default router;