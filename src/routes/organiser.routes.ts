import { Router } from 'express';
import { OrganiserController } from '../controllers/organiser.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', OrganiserController.index);
router.get('/:id', OrganiserController.show);
router.post('/', OrganiserController.create);
router.put('/:id', OrganiserController.update);
router.delete('/:id', OrganiserController.destroy);

export default router;