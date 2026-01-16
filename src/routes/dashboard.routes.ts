import { Router } from 'express';
import { DashboardController } from '../controllers/dashboard.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/events/:event_id/dashboard', DashboardController.getEventDashboard);
router.get('/organisers/:organiser_id/dashboard', DashboardController.getOrganiserDashboard);

export default router;