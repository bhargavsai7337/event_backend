import { Router } from 'express';
import { PublicController } from '../controllers/public.controller';
import { optionalAuth } from '../middleware/auth.middleware';

const router = Router();

// Public routes - no authentication required (or optional)
router.get('/events/:event_id', optionalAuth, PublicController.getEventPage);
router.get('/events/:event_id/calendar.ics', PublicController.downloadCalendarIcs);
router.post('/events/:event_id/contact-organiser', PublicController.contactOrganiser);
router.post('/events/:event_id/show-hidden-tickets', PublicController.showHiddenTickets);

export default router;