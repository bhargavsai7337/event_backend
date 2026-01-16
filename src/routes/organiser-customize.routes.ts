import { Router } from 'express';
import { OrganiserCustomizeController } from '../controllers/organiser-customize.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/organisers/:organiser_id/customize', OrganiserCustomizeController.getCustomization);
router.post('/organisers/:organiser_id/customize', OrganiserCustomizeController.updateOrganiser);

export default router;