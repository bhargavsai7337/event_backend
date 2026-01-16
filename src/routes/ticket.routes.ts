import { Router } from 'express';
import { TicketController } from '../controllers/ticket.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', TicketController.index);
router.get('/:id', TicketController.show);
router.post('/', TicketController.create);
router.put('/:id', TicketController.update);
router.delete('/:id', TicketController.destroy);
router.post('/:id/pause', TicketController.pause);
router.post('/order', TicketController.updateOrder);

export default router;