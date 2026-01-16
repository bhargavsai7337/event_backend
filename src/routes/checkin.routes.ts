import { Router } from 'express';
import { CheckInController } from '../controllers/checkin.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/events/:event_id/check-in', CheckInController.getCheckIn);
router.post('/events/:event_id/check-in/search', CheckInController.searchAttendees);
router.post('/events/:event_id/qrcode-check-in', CheckInController.qrCodeCheckIn);
router.post('/events/:event_id/confirm-order-tickets/:order_id', CheckInController.confirmOrderTickets);

export default router;