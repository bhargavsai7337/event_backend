import { Request, Response, NextFunction } from 'express';
import Order from '../models/Order';
import Event from '../models/Event';
import Attendee from '../models/Attendee';
import { AppError } from '../middleware/errorHandler';
import { body, validationResult } from 'express-validator';

export class OrderController {
  public static index = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id } = req.query;
      const where: any = {};

      if (event_id) where.event_id = event_id;

      const orders = await Order.findAll({
        where,
        include: [
          { model: Event, as: 'event', attributes: ['id', 'title'] },
          { model: Attendee, as: 'attendees' }
        ],
        order: [['created_at', 'DESC']]
      });

      res.json({ status: 'success', data: { orders } });
    } catch (error) {
      next(error);
    }
  };

  public static show = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const order = await Order.findByPk(id, {
        include: [
          { model: Event, as: 'event' },
          { model: Attendee, as: 'attendees', include: [{ model: Attendee.associations.ticket.target, as: 'ticket' }] }
        ]
      });

      if (!order) {
        res.status(404).json({ status: 'error', message: 'Order not found' });
        return;
      }

      res.json({ status: 'success', data: { order } });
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

      const order = await Order.create(req.body);
      res.status(201).json({ status: 'success', data: { order } });
    } catch (error) {
      next(error);
    }
  };

  public static update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const order = await Order.findByPk(id);

      if (!order) {
        res.status(404).json({ status: 'error', message: 'Order not found' });
        return;
      }

      await order.update(req.body);
      res.json({ status: 'success', data: { order } });
    } catch (error) {
      next(error);
    }
  };

  public static destroy = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const order = await Order.findByPk(id);

      if (!order) {
        res.status(404).json({ status: 'error', message: 'Order not found' });
        return;
      }

      await order.destroy();
      res.json({ status: 'success', message: 'Order deleted successfully' });
    } catch (error) {
      next(error);
    }
  };

  public static cancel = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const { refund_amount } = req.body;

      const order = await Order.findByPk(id, {
        include: [{ model: Event, as: 'event' }]
      });

      if (!order) {
        res.status(404).json({ status: 'error', message: 'Order not found' });
        return;
      }

      // Process refund if payment exists
      if (order.transaction_id && order.amount > 0) {
        const paymentService = (await import('../services/payment.service')).default;
        await paymentService.initialize(1, order.account_id);

        const refundAmount = refund_amount || order.amount;
        const refundResult = await paymentService.refundPayment(
          order.transaction_id,
          refundAmount
        );

        if (refundResult.success) {
          order.is_refunded = refundAmount >= order.amount;
          order.is_partially_refunded = refundAmount < order.amount;
          order.amount_refunded = (order.amount_refunded || 0) + refundAmount;
        }
      }

      order.is_cancelled = true;
      await order.save();

      // Cancel all attendees
      const attendees = await Attendee.findAll({ where: { order_id: id } });
      for (const attendee of attendees) {
        attendee.is_cancelled = true;
        await attendee.save();
      }

      res.json({ status: 'success', message: 'Order cancelled successfully', data: { order } });
    } catch (error) {
      next(error);
    }
  };

  public static resend = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const order = await Order.findByPk(id, {
        include: [{ model: Attendee, as: 'attendees' }]
      }) as any;

      if (!order) {
        res.status(404).json({ status: 'error', message: 'Order not found' });
        return;
      }

      const emailService = (await import('../services/email.service')).default;
      await emailService.sendOrderConfirmation(order, order.attendees);

      res.json({ status: 'success', message: 'Order confirmation email sent' });
    } catch (error) {
      next(error);
    }
  };

  public static markPaymentReceived = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const order = await Order.findByPk(id);

      if (!order) {
        res.status(404).json({ status: 'error', message: 'Order not found' });
        return;
      }

      // Update order status to payment received
      order.order_status_id = 1; // Assuming 1 = Completed/Paid
      await order.save();

      res.json({ status: 'success', message: 'Payment marked as received', data: { order } });
    } catch (error) {
      next(error);
    }
  };

  public static exportOrders = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id } = req.params;
      const { format } = req.query;

      const orders = await Order.findAll({
        where: { event_id: parseInt(event_id) },
        include: [{ model: Event, as: 'event' }]
      });

      const exportService = (await import('../services/export.service')).default;
      const { csv, xls } = await exportService.exportOrders(orders);

      if (format === 'xls') {
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=orders-${event_id}.xlsx`);
        res.send(xls);
      } else {
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename=orders-${event_id}.csv`);
        res.send(csv);
      }
    } catch (error) {
      next(error);
    }
  };

  // Message order
  public static messageOrder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ status: 'error', errors: errors.array() });
        return;
      }

      const { id } = req.params;
      const { subject, message, send_copy } = req.body;

      const order = await Order.findByPk(id, {
        include: [{ model: Event, as: 'event' }]
      }) as any;

      if (!order) {
        res.status(404).json({ status: 'error', message: 'Order not found' });
        return;
      }

      const emailService = (await import('../services/email.service')).default;
      await emailService.sendEmail({
        to: order.email,
        subject: subject,
        html: message.replace(/\{\{order_reference\}\}/g, order.order_reference)
      });

      if (send_copy) {
        // Send copy to organiser
        await emailService.sendEmail({
          to: order.event?.organiser?.email || '',
          subject: `Copy: ${subject}`,
          html: `Copy of message sent to ${order.email}:<br/><br/>${message}`
        });
      }

      res.json({ status: 'success', message: 'Message sent successfully' });
    } catch (error) {
      next(error);
    }
  };

  public static validateMessage = [
    body('subject').trim().notEmpty().isLength({ max: 250 }).withMessage('Subject is required (max 250 chars)'),
    body('message').trim().notEmpty().isLength({ max: 5000 }).withMessage('Message is required (max 5000 chars)')
  ];
}
