import { Router } from 'express';
import { AccountController } from '../controllers/account.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/account', AccountController.getAccount);
router.put('/account', AccountController.validateUpdate, AccountController.updateAccount);
router.post('/account/invite-user', AccountController.validateInvite, AccountController.inviteUser);

export default router;