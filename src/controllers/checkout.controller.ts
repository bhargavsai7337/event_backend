import { Request, Response, NextFunction } from 'express';
import { Op } from 'sequelize';
import Event from '../models/Event';
import Ticket from '../models/Ticket';
import Order from '../models/Order';
import Attendee from '../models/Attendee';
import ReservedTickets from '../models/ReservedTickets';
import EventAccessCodes from '../models/EventAccessCodes';
import OrderItem from '../models/OrderItem';
import QuestionAnswer from '../models/QuestionAnswer';
import Organiser from '../models/Organiser';
import paymentService from '../services/payment.service';
import emailService from '../services/email.service';
import { AppError } from '../middleware/errorHandler';
import { body, validationResult } from 'express-validator';
import moment from 'moment';

export class CheckoutController {
  // Validate ticket selection
  public static validateTickets = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id } = req.params;
      const { tickets, access_code } = req.body;
      const sessionId = req.sessionID || req.ip;

      if (!tickets || Object.keys(tickets).length === 0) {
        res.status(400).json({ status: 'error', message: 'No tickets selected' });
        return;
      }

      const event = await Event.findByPk(event_id, {
        include: [{ model: Event.associations.organiser.target, as: 'organiser' }]
      });

      if (!event) {
        res.status(404).json({ status: 'error', message: 'Event not found' });
        return;
      }

      // Validate access code if provided
      if (access_code) {
        const accessCodes = await EventAccessCodes.findFromCode(access_code, parseInt(event_id));
        if (accessCodes.length === 0) {
          res.status(400).json({ status: 'error', message: 'Invalid access code' });
          return;
        }
      }

      // Remove existing reservations for this session
      await ReservedTickets.destroy({ where: { session_id: sessionId } });

      const orderExpiresTime = moment().add(15, 'minutes').toDate(); // 15 min reservation
      const ticketData: any[] = [];
      let orderTotal = 0;
      let bookingFee = 0;
      let organiserBookingFee = 0;
      let totalTicketQuantity = 0;

      // Validate each ticket
      for (const [ticketId, quantity] of Object.entries(tickets)) {
        const qty = parseInt(quantity as string);
        if (qty < 1) continue;

        const ticket = await Ticket.findByPk(ticketId);
        if (!ticket || ticket.event_id !== parseInt(event_id)) {
          res.status(400).json({ status: 'error', message: `Invalid ticket: ${ticketId}` });
          return;
        }

        // Check availability
        if (ticket.quantity_available !== null) {
          const remaining = ticket.quantity_available - ticket.quantity_sold;
          if (qty > remaining) {
            res.status(400).json({ 
              status: 'error', 
              message: `Only ${remaining} tickets available for ${ticket.title}` 
            });
            return;
          }
        }

        // Check min/max per person
        if (ticket.min_per_person && qty < ticket.min_per_person) {
          res.status(400).json({ 
            status: 'error', 
            message: `Minimum ${ticket.min_per_person} tickets required for ${ticket.title}` 
          });
          return;
        }

        if (ticket.max_per_person && qty > ticket.max_per_person) {
          res.status(400).json({ 
            status: 'error', 
            message: `Maximum ${ticket.max_per_person} tickets allowed for ${ticket.title}` 
          });
          return;
        }

        const ticketPrice = qty * parseFloat(ticket.price.toString());
        orderTotal += ticketPrice;
        totalTicketQuantity += qty;

        ticketData.push({
          ticket_id: ticketId,
          ticket,
          quantity: qty,
          price: ticketPrice
        });

        // Reserve tickets
        await ReservedTickets.create({
          ticket_id: parseInt(ticketId),
          quantity_reserved: qty,
          expires_at: orderExpiresTime,
          session_id: sessionId as string
        });
      }

      if (ticketData.length === 0) {
        res.status(400).json({ status: 'error', message: 'No valid tickets selected' });
        return;
      }

      // Store in session (or return to client for stateless approach)
      const orderData = {
        event_id: parseInt(event_id),
        tickets: ticketData,
        order_total: orderTotal,
        booking_fee: bookingFee,
        organiser_booking_fee: organiserBookingFee,
        total_booking_fee: bookingFee + organiserBookingFee,
        total_amount: orderTotal + bookingFee + organiserBookingFee,
        total_ticket_quantity: totalTicketQuantity,
        expires_at: orderExpiresTime,
          session_id: (sessionId || '') as string,
        access_code: access_code || null
      };

      res.json({
        status: 'success',
        data: orderData
      });
    } catch (error) {
      next(error);
    }
  };

  // Create order with payment
  public static createOrder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id } = req.params;
      const {
        tickets,
        order_total,
        first_name,
        last_name,
        email,
        payment_method_id,
        payment_intent_id,
        access_code
      } = req.body;

      const sessionId = req.sessionID || req.ip;

      if (!tickets || tickets.length === 0) {
        res.status(400).json({ status: 'error', message: 'No tickets in order' });
        return;
      }

      const event = await Event.findByPk(event_id);
      if (!event) {
        res.status(404).json({ status: 'error', message: 'Event not found' });
        return;
      }

      // Validate access code if provided
      if (access_code) {
        const accessCodes = await EventAccessCodes.findFromCode(access_code, parseInt(event_id));
        if (accessCodes.length > 0) {
          await EventAccessCodes.logUsage(parseInt(event_id), access_code);
        }
      }

      // Process payment if required
      let transactionId: string | undefined;
      if (order_total > 0 && payment_method_id) {
        await paymentService.initialize(1, event.account_id); // Default gateway
        const paymentResult = await paymentService.processPayment(
          order_total,
          'usd', // Get from event currency
          payment_method_id,
          `Order for ${event.title}`,
          { event_id: event_id.toString() }
        );

        if (!paymentResult.success) {
          res.status(400).json({ status: 'error', message: paymentResult.error || 'Payment failed' });
          return;
        }

        transactionId = paymentResult.transactionId;
      }

      // Generate order reference
      const orderReference = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

      // Create order
      const order = await Order.create({
        account_id: event.account_id,
        event_id: parseInt(event_id),
        order_status_id: transactionId ? 1 : 1, // 1 = Completed
        first_name,
        last_name,
        email,
        order_reference: orderReference,
        amount: order_total,
        transaction_id: transactionId,
        organiser_booking_fee: 0,
        booking_fee: 0,
        is_cancelled: false,
        is_refunded: false,
        is_deleted: false,
        is_partially_refunded: false,
        is_business: false
      });

      // Create attendees and order items
      const attendees = [];
      for (const ticketData of tickets) {
        const ticket = await Ticket.findByPk(ticketData.ticket_id);
        if (!ticket) continue;

        // Create order item
        await OrderItem.create({
          order_id: order.id,
          title: ticket.title,
          quantity: ticketData.quantity,
          unit_price: parseFloat(ticket.price.toString())
        });

        // Create attendees (simplified - in real app, handle multiple attendees per ticket)
        for (let i = 0; i < ticketData.quantity; i++) {
          const privateRef = Math.floor(100000000 + Math.random() * 900000000);
          const attendeeRef = `ATT-${order.id}-${i + 1}-${privateRef.toString().substr(-6)}`;
          
          const attendee = await Attendee.create({
            order_id: order.id,
            event_id: parseInt(event_id),
            ticket_id: ticketData.ticket_id,
            account_id: event.account_id,
            first_name: ticketData.attendees?.[i]?.first_name || first_name,
            last_name: ticketData.attendees?.[i]?.last_name || last_name,
            email: ticketData.attendees?.[i]?.email || email,
            reference: attendeeRef,
            is_cancelled: false,
            has_arrived: false,
            private_reference_number: privateRef
          });
          attendees.push(attendee);

          // Update ticket quantity sold
          await ticket.increment('quantity_sold');
          await ticket.increment('sales_volume', { by: parseFloat(ticket.price.toString()) });
        }
      }

      // Update event sales volume
      await event.increment('sales_volume', { by: order_total });

      // Remove reserved tickets
      await ReservedTickets.destroy({ where: { session_id: sessionId } });

      // Send confirmation email
      try {
        await emailService.sendOrderConfirmation(order, attendees);
      } catch (emailError) {
        console.error('Email send error:', emailError);
        // Don't fail the order if email fails
      }

      res.status(201).json({
        status: 'success',
        message: 'Order created successfully',
        data: {
          order,
          attendees
        }
      });
    } catch (error) {
      next(error);
    }
  };

  // Get public order details
  public static getOrderDetails = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { order_reference } = req.params;

      const order = await Order.findOne({
        where: { order_reference },
        include: [
          { model: Event, as: 'event' },
          { model: Attendee, as: 'attendees', include: [{ model: Ticket, as: 'ticket' }] }
        ]
      });

      if (!order) {
        res.status(404).json({ status: 'error', message: 'Order not found' });
        return;
      }

      res.json({
        status: 'success',
        data: { order }
      });
    } catch (error) {
      next(error);
    }
  };

  // Create payment intent (for Stripe)
  public static createPaymentIntent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { amount, currency, event_id } = req.body;

      await paymentService.initialize(1, 1); // Default
      const result = await paymentService.createPaymentIntent(
        amount,
        currency || 'usd',
        { event_id: event_id?.toString() || '' }
      );

      res.json({
        status: 'success',
        data: result
      });
    } catch (error) {
      next(error);
    }
  };

  // Hold token for seat selection
  public static holdToken = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id } = req.params;
      const { hold_token } = req.body;
      const sessionId = (req as any).sessionID || req.ip;

      // Store hold token in reserved tickets
      await ReservedTickets.create({
        ticket_id: 0, // Placeholder for seat-based reservations
        quantity_reserved: 0,
        expires_at: new Date(Date.now() + 15 * 60 * 1000), // 15 minutes
        session_id: sessionId as string,
        hold_token: hold_token
      });

      res.json({
        status: 'success',
        message: 'Hold token saved'
      });
    } catch (error) {
      next(error);
    }
  };

  // Expire hold token
  public static expireHoldToken = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id } = req.params;
      const sessionId = (req as any).sessionID || req.ip;

      // Remove hold token reservations
      await ReservedTickets.destroy({
        where: {
          session_id: sessionId as string,
          hold_token: { [Op.ne as any]: null }
        }
      });

      res.json({
        status: 'success',
        message: 'Hold token expired'
      });
    } catch (error) {
      next(error);
    }
  };
}
