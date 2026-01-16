import { Router } from 'express';
import { TheatreRequestController } from '../controllers/theatre-request.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/organisers/:organiser_id/theatre-requests', TheatreRequestController.index);
router.post('/theatre-requests/:id/approve', TheatreRequestController.approve);
router.post('/theatre-requests/:id/reject', TheatreRequestController.reject);
router.get('/organisers/:organiser_id/theatre-requests/export', TheatreRequestController.export);
router.get('/theatre-requests/index', TheatreRequestController.getRequestIndex);

export default router;