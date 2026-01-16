import { Router } from 'express';
import { CheckoutController } from '../controllers/checkout.controller';
import { optionalAuth } from '../middleware/auth.middleware';

const router = Router();

// Public checkout routes (no auth required for ticket purchase)
router.post('/events/:event_id/validate-tickets', CheckoutController.validateTickets);
router.post('/events/:event_id/create-order', CheckoutController.createOrder);
router.post('/events/:event_id/hold-token', CheckoutController.holdToken);
router.post('/events/:event_id/expire-hold-token', CheckoutController.expireHoldToken);
router.post('/payment-intent', CheckoutController.createPaymentIntent);
router.get('/orders/:order_reference', CheckoutController.getOrderDetails);
router.get('/orders/:order_reference/tickets', CheckoutController.getOrderDetails); // Order tickets view

export default router;