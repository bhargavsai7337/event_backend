import { Router } from 'express';
import { TheatreSeatsController } from '../controllers/theatre-seats.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.post('/theatre-seats', TheatreSeatsController.validateCreate, TheatreSeatsController.createSeats);

export default router;