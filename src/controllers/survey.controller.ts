import { Request, Response, NextFunction } from 'express';
import Question from '../models/Question';
import QuestionOption from '../models/QuestionOption';
import QuestionAnswer from '../models/QuestionAnswer';
import Attendee from '../models/Attendee';
import Event from '../models/Event';
import { Op } from 'sequelize';
import { body, validationResult } from 'express-validator';
import exportService from '../services/export.service';

export class SurveyController {
  public static index = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id } = req.params;
      const questions = await Question.findAll({
        where: {},
        include: [
          {
            model: Event,
            as: 'events',
            where: { id: parseInt(event_id) },
            required: false
          },
          { model: QuestionOption, as: 'options' }
        ],
        order: [['sort_order', 'ASC']]
      });

      res.json({ status: 'success', data: { questions } });
    } catch (error) {
      next(error);
    }
  };

  public static create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ status: 'error', errors: errors.array() });
        return;
      }

      const { event_id } = req.params;
      const { title, instructions, question_type_id, is_required, options, ticket_ids } = req.body;

      const event = await Event.findByPk(event_id);
      if (!event) {
        res.status(404).json({ status: 'error', message: 'Event not found' });
        return;
      }

      const question = await Question.create({
        title,
        instructions: instructions || '',
        question_type_id,
        account_id: event.account_id,
        is_required: is_required || false,
        is_enabled: true
      });

      // Add options if provided
      if (options && Array.isArray(options)) {
        for (const optionName of options) {
          if (optionName.trim()) {
            await QuestionOption.create({
              question_id: question.id,
              name: optionName
            });
          }
        }
      }

      // Associate with event (via event_question pivot table would need separate model)
      res.status(201).json({
        status: 'success',
        message: 'Question created successfully',
        data: { question }
      });
    } catch (error) {
      next(error);
    }
  };

  public static update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { question_id } = req.params;
      const question = await Question.findByPk(question_id, {
        include: [{ model: QuestionOption, as: 'options' }]
      });

      if (!question) {
        res.status(404).json({ status: 'error', message: 'Question not found' });
        return;
      }

      const { title, instructions, is_required, is_enabled, options } = req.body;

      await question.update({
        title: title || question.title,
        instructions: instructions || question.instructions,
        is_required: is_required !== undefined ? is_required : question.is_required,
        is_enabled: is_enabled !== undefined ? is_enabled : question.is_enabled
      });

      // Update options if provided
      if (options && Array.isArray(options)) {
        // Delete existing options
        await QuestionOption.destroy({ where: { question_id: question.id } });
        // Create new options
        for (const optionName of options) {
          if (optionName.trim()) {
            await QuestionOption.create({
              question_id: question.id,
              name: optionName
            });
          }
        }
      }

      res.json({
        status: 'success',
        message: 'Question updated successfully',
        data: { question }
      });
    } catch (error) {
      next(error);
    }
  };

  public static destroy = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { question_id } = req.params;
      const question = await Question.findByPk(question_id);

      if (!question) {
        res.status(404).json({ status: 'error', message: 'Question not found' });
        return;
      }

      await question.destroy();
      res.json({ status: 'success', message: 'Question deleted successfully' });
    } catch (error) {
      next(error);
    }
  };

  public static getAnswers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id, question_id } = req.params;
      const answers = await QuestionAnswer.findAll({
        where: { question_id: parseInt(question_id) },
        include: [
          {
            model: Question,
            as: 'question',
            include: [
              {
                model: Event,
                as: 'events',
                where: { id: parseInt(event_id) },
                required: true
              }
            ]
          }
        ]
      });

      res.json({ status: 'success', data: { answers } });
    } catch (error) {
      next(error);
    }
  };

  public static exportAnswers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id } = req.params;
      const { format } = req.query;

      // Get all questions and answers for the event
      const questions = await Question.findAll({
        include: [
          {
            model: Event,
            as: 'events',
            where: { id: parseInt(event_id) },
            required: false
          }
        ]
      });

      // Build export data
      const exportData: any[] = [];
      for (const question of questions) {
        const answers = await QuestionAnswer.findAll({
          where: { question_id: question.id },
          include: [{ model: Attendee, as: 'attendee' }]
        });

        answers.forEach((answer: any) => {
          exportData.push({
            question: question.title,
            answer: answer.answer_text,
            attendee: answer.attendee?.email || '',
            order_reference: (answer.attendee as any)?.order?.order_reference || ''
          });
        });
      }

      if (format === 'xls') {
        const xls = await exportService.exportToXLS(
          exportData,
          ['question', 'answer', 'attendee', 'order_reference'],
          'survey-answers'
        );
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=survey-answers-${event_id}.xlsx`);
        res.send(xls);
      } else {
        const csv = await exportService.exportToCSV(exportData, [
          { label: 'Question', value: 'question' },
          { label: 'Answer', value: 'answer' },
          { label: 'Attendee', value: 'attendee' },
          { label: 'Order Reference', value: 'order_reference' }
        ]);
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename=survey-answers-${event_id}.csv`);
        res.send(csv);
      }
    } catch (error) {
      next(error);
    }
  };

  // Update question order
  public static updateQuestionOrder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id } = req.params;
      const { question_ids } = req.body;

      if (!Array.isArray(question_ids)) {
        res.status(400).json({ status: 'error', message: 'Question IDs array is required' });
        return;
      }

      for (let i = 0; i < question_ids.length; i++) {
        await Question.update(
          { sort_order: i + 1 },
          { where: { id: question_ids[i] } }
        );
      }

      res.json({
        status: 'success',
        message: 'Question order updated successfully'
      });
    } catch (error) {
      next(error);
    }
  };

  // Enable/disable question
  public static enableQuestion = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id, question_id } = req.params;
      const { is_enabled } = req.body;

      await Question.update(
        { is_enabled: is_enabled === true || is_enabled === '1' },
        { where: { id: parseInt(question_id) } }
      );

      res.json({
        status: 'success',
        message: `Question ${is_enabled ? 'enabled' : 'disabled'} successfully`
      });
    } catch (error) {
      next(error);
    }
  };

  public static validateCreate = [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('question_type_id').isInt().withMessage('Question type is required')
  ];
}
