import { Router } from 'express';
import { CustomizeController } from '../controllers/customize.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/events/:event_id/customize', CustomizeController.getEventCustomization);
router.post('/events/:event_id/customize/design', CustomizeController.updateEventDesign);
router.post('/events/:event_id/customize/ticket-design', CustomizeController.updateTicketDesign);
router.post('/events/:event_id/customize/fees', CustomizeController.updateEventFees);
router.post('/events/:event_id/customize/social', CustomizeController.updateSocialSettings);

export default router;