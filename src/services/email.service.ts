import nodemailer from 'nodemailer';
import { AppError } from '../middleware/errorHandler';

export interface EmailOptions {
  to: string | string[];
  subject: string;
  html?: string;
  text?: string;
  from?: string;
}

export class EmailService {
  private transporter: nodemailer.Transporter | null = null;

  constructor() {
    this.initialize();
  }

  private async initialize(): Promise<void> {
    const smtpConfig = {
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    };

    if (smtpConfig.auth.user && smtpConfig.auth.pass) {
      this.transporter = nodemailer.createTransport(smtpConfig);
    }
  }

  async sendEmail(options: EmailOptions): Promise<void> {
    if (!this.transporter) {
      console.warn('Email service not configured. Email not sent:', options.subject);
      return;
    }

    try {
      await this.transporter.sendMail({
        from: options.from || process.env.SMTP_FROM || 'noreply@eventbooking.com',
        to: Array.isArray(options.to) ? options.to.join(', ') : options.to,
        subject: options.subject,
        html: options.html,
        text: options.text
      });
    } catch (error: any) {
      console.error('Email send error:', error);
      throw new AppError(`Failed to send email: ${error.message}`, 500);
    }
  }

  async sendOrderConfirmation(order: any, attendees: any[]): Promise<void> {
    const html = `
      <h2>Order Confirmation</h2>
      <p>Thank you for your order!</p>
      <p><strong>Order Reference:</strong> ${order.order_reference}</p>
      <p><strong>Total:</strong> $${order.amount}</p>
      <h3>Attendees:</h3>
      <ul>
        ${attendees.map(a => `<li>${a.first_name} ${a.last_name} - ${a.email}</li>`).join('')}
      </ul>
    `;

    await this.sendEmail({
      to: order.email,
      subject: `Order Confirmation - ${order.order_reference}`,
      html
    });
  }

  async sendTicketEmail(attendee: any, event: any, ticketPdfPath?: string): Promise<void> {
    const html = `
      <h2>Your Ticket</h2>
      <p>Hi ${attendee.first_name},</p>
      <p>Your ticket for <strong>${event.title}</strong> is attached.</p>
      <p><strong>Reference:</strong> ${attendee.reference}</p>
      <p>See you at the event!</p>
    `;

    await this.sendEmail({
      to: attendee.email,
      subject: `Your Ticket for ${event.title}`,
      html
    });
  }

  async sendPasswordResetEmail(email: string, resetToken: string): Promise<void> {
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    const html = `
      <h2>Password Reset</h2>
      <p>Click the link below to reset your password:</p>
      <p><a href="${resetUrl}">${resetUrl}</a></p>
      <p>This link will expire in 1 hour.</p>
    `;

    await this.sendEmail({
      to: email,
      subject: 'Password Reset Request',
      html
    });
  }
}

export default new EmailService();