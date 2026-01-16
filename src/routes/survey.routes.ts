import { Router } from 'express';
import { SurveyController } from '../controllers/survey.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/events/:event_id/questions', SurveyController.index);
router.post('/events/:event_id/questions', SurveyController.validateCreate, SurveyController.create);
router.put('/events/:event_id/questions/:question_id', SurveyController.update);
router.delete('/events/:event_id/questions/:question_id', SurveyController.destroy);
router.get('/events/:event_id/questions/:question_id/answers', SurveyController.getAnswers);
router.post('/events/:event_id/questions/update-order', SurveyController.updateQuestionOrder);
router.post('/events/:event_id/questions/:question_id/enable', SurveyController.enableQuestion);
router.get('/events/:event_id/answers/export', SurveyController.exportAnswers);

export default router;