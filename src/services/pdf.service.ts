import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import Event from '../models/Event';
import Order from '../models/Order';
import Attendee from '../models/Attendee';

interface TicketData {
  order: Order;
  event: Event;
  attendees: Attendee[];
  seatNumbers?: string[];
}

export class PDFService {
  private static ticketsDir = path.join(process.cwd(), 'public', 'user_content', 'event_pdf_tickets');

  // Ensure directory exists
  private static ensureDirectory(): void {
    if (!fs.existsSync(this.ticketsDir)) {
      fs.mkdirSync(this.ticketsDir, { recursive: true });
    }
  }

  // Generate PDF tickets for an order
  public static async generateOrderTickets(data: TicketData): Promise<string> {
    this.ensureDirectory();
    const fileName = `${data.order.order_reference}.pdf`;
    const filePath = path.join(this.ticketsDir, fileName);

    // Check if file already exists
    if (fs.existsSync(filePath)) {
      return fileName;
    }

    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({
          size: 'LETTER',
          margins: { top: 50, bottom: 50, left: 50, right: 50 }
        });

        const stream = fs.createWriteStream(filePath);
        doc.pipe(stream);

        // Add header
        doc.fontSize(20).text(data.event.title, { align: 'center' });
        doc.moveDown(0.5);

        if ((data.event as any).organiser) {
          doc.fontSize(12).text(`Organised by: ${(data.event as any).organiser?.name || 'N/A'}`, { align: 'center' });
          doc.moveDown(0.5);
        }

        // Add event details
        doc.fontSize(10);
        doc.text(`Order Reference: ${data.order.order_reference}`);
        doc.text(`Order Date: ${new Date(data.order.created_at || new Date()).toLocaleDateString()}`);
        doc.text(`Event Date: ${new Date(data.event.start_date).toLocaleDateString()}`);
        if ((data.event as any).venue_name) {
          doc.text(`Venue: ${(data.event as any).venue_name}`);
        }
        if ((data.event as any).venue_name_location) {
          doc.text(`Location: ${(data.event as any).venue_name_location}`);
        } else if ((data.event as any).location) {
          doc.text(`Location: ${(data.event as any).location}`);
        }
        doc.moveDown(1);

        // Add attendees/tickets
        data.attendees.forEach((attendee: any, index: number) => {
          if (index > 0) {
            doc.addPage();
          }

          // Ticket border
          doc.rect(25, 25, 545, 200).stroke();

          // Ticket content
          doc.fontSize(16).text('TICKET', { align: 'center' });
          doc.moveDown(0.5);

          doc.fontSize(12);
          doc.text(`Name: ${attendee.first_name} ${attendee.last_name}`);
          doc.text(`Email: ${attendee.email}`);
          doc.text(`Reference: ${attendee.reference}`);

          if (attendee.ticket) {
            doc.text(`Ticket Type: ${attendee.ticket.title}`);
            doc.text(`Price: $${(attendee.ticket.price / 100).toFixed(2)}`);
          }

          if (data.seatNumbers && data.seatNumbers[index]) {
            doc.text(`Seat: ${data.seatNumbers[index]}`);
          }

          // QR Code placeholder
          doc.moveDown(1);
          doc.fontSize(10).text(`QR Code: ${attendee.reference}`, { align: 'center' });

          // Footer
          doc.fontSize(8);
          doc.text('Please present this ticket at the event entrance.', { align: 'center' });
        });

        doc.end();

        stream.on('finish', () => {
          // Update order with PDF path
          data.order.update({
            ticket_pdf_path: `user_content/event_pdf_tickets/${fileName}`
          }).catch(console.error);

          resolve(fileName);
        });

        stream.on('error', (err) => {
          reject(err);
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  // Generate PDF ticket for single attendee
  public static async generateAttendeeTicket(attendee: Attendee, event: Event): Promise<string> {
    this.ensureDirectory();
    const fileName = `${attendee.reference}.pdf`;
    const filePath = path.join(this.ticketsDir, fileName);

    // Check if file already exists
    if (fs.existsSync(filePath)) {
      return fileName;
    }

    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({
          size: 'LETTER',
          margins: { top: 50, bottom: 50, left: 50, right: 50 }
        });

        const stream = fs.createWriteStream(filePath);
        doc.pipe(stream);

        // Add header
        doc.fontSize(20).text(event.title, { align: 'center' });
        doc.moveDown(0.5);

        // Ticket border
        doc.rect(25, 25, 545, 400).stroke();

        // Ticket content
        doc.fontSize(16).text('TICKET', { align: 'center' });
        doc.moveDown(1);

        doc.fontSize(12);
        doc.text(`Name: ${attendee.first_name} ${attendee.last_name}`);
        doc.text(`Email: ${attendee.email}`);
        doc.text(`Reference: ${attendee.reference}`);

        if ((attendee as any).ticket) {
          doc.text(`Ticket Type: ${(attendee as any).ticket.title}`);
        }

        if ((attendee as any).order) {
          doc.text(`Order Reference: ${(attendee as any).order.order_reference}`);
        }

        // QR Code placeholder
        doc.moveDown(2);
        doc.fontSize(10).text(`QR Code: ${attendee.reference}`, { align: 'center' });

        // Footer
        doc.fontSize(8);
        doc.text('Please present this ticket at the event entrance.', { align: 'center' });

        doc.end();

        stream.on('finish', () => {
          resolve(fileName);
        });

        stream.on('error', (err) => {
          reject(err);
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  // Get PDF file path
  public static getTicketPath(fileName: string): string {
    return path.join(this.ticketsDir, fileName);
  }

  // Check if PDF exists
  public static ticketExists(fileName: string): boolean {
    return fs.existsSync(path.join(this.ticketsDir, fileName));
  }
}

export default PDFService;