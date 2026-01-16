import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Public routes
router.post('/register', AuthController.validateRegister, AuthController.register);
router.post('/login', AuthController.validateLogin, AuthController.login);
router.post('/logout', AuthController.logout);
router.post('/forgot-password', AuthController.validateForgotPassword, AuthController.forgotPassword);
router.post('/reset-password', AuthController.validateResetPassword, AuthController.resetPassword);

// Protected routes
router.get('/me', authenticate, AuthController.getCurrentUser);

export default router;