import { Router } from 'express';
import { OrderController } from '../controllers/order.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', OrderController.index);
router.get('/:id', OrderController.show);
router.post('/', OrderController.create);
router.put('/:id', OrderController.update);
router.delete('/:id', OrderController.destroy);
router.post('/:id/cancel', OrderController.cancel);
router.post('/:id/resend', OrderController.resend);
router.post('/:id/mark-payment-received', OrderController.markPaymentReceived);
router.post('/:id/message', OrderController.validateMessage, OrderController.messageOrder);
router.get('/events/:event_id/export', OrderController.exportOrders);

export default router;