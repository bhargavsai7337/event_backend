import { Router } from 'express';
import { AttendeeController } from '../controllers/attendee.controller';
import { authenticate } from '../middleware/auth.middleware';
import { uploadSingle } from '../middleware/upload.middleware';

const router = Router();

router.use(authenticate);

router.get('/', AttendeeController.index);
router.get('/:id', AttendeeController.show);
router.post('/', AttendeeController.create);
router.put('/:id', AttendeeController.update);
router.delete('/:id', AttendeeController.destroy);
router.post('/:id/check-in', AttendeeController.checkIn);
router.post('/:id/cancel', AttendeeController.cancel);
router.post('/:id/resend-ticket', AttendeeController.resendTicket);
router.post('/events/:event_id/invite', AttendeeController.validateInvite, AttendeeController.inviteAttendee);
router.post('/events/:event_id/import', uploadSingle('attendees_list'), AttendeeController.importAttendees);
router.post('/:id/message', AttendeeController.validateMessage, AttendeeController.messageAttendee);
router.post('/events/:event_id/message', AttendeeController.validateMessage, AttendeeController.messageAttendees);
router.get('/events/:event_id/print', AttendeeController.printAttendees);
router.get('/events/:event_id/export', AttendeeController.exportAttendees);

export default router;