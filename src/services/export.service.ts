import { Parser } from 'json2csv';
import ExcelJS from 'exceljs';

export class ExportService {
  async exportToCSV(data: any[], fields: any[]): Promise<string> {
    const parser = new Parser({ fields });
    return parser.parse(data);
  }

  async exportToXLS(data: any[], headers: string[], filename: string): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Export');

    // Add headers
    worksheet.addRow(headers);

    // Style headers
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' }
    };

    // Add data
    data.forEach(row => {
      const values = headers.map(header => row[header] || '');
      worksheet.addRow(values);
    });

    // Auto-fit columns
    worksheet.columns.forEach((column: any) => {
      if (column.header) {
        column.width = Math.max(column.header.length, 15);
      }
    });

    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);
  }

  async exportAttendees(attendees: any[]): Promise<{ csv: string; xls: Buffer }> {
    const fields = [
      { label: 'Reference', value: 'reference' },
      { label: 'First Name', value: 'first_name' },
      { label: 'Last Name', value: 'last_name' },
      { label: 'Email', value: 'email' },
      { label: 'Ticket', value: 'ticket.title' },
      { label: 'Order Reference', value: 'order.order_reference' },
      { label: 'Has Arrived', value: 'has_arrived' }
    ];

    const headers = ['Reference', 'First Name', 'Last Name', 'Email', 'Ticket', 'Order Reference', 'Has Arrived'];
    const csv = await this.exportToCSV(attendees, fields);
    const xls = await this.exportToXLS(attendees, headers, 'attendees');

    return { csv, xls };
  }

  async exportOrders(orders: any[]): Promise<{ csv: string; xls: Buffer }> {
    const fields = [
      { label: 'Order Reference', value: 'order_reference' },
      { label: 'First Name', value: 'first_name' },
      { label: 'Last Name', value: 'last_name' },
      { label: 'Email', value: 'email' },
      { label: 'Amount', value: 'amount' },
      { label: 'Status', value: 'orderStatus.name' },
      { label: 'Date', value: 'created_at' }
    ];

    const headers = ['Order Reference', 'First Name', 'Last Name', 'Email', 'Amount', 'Status', 'Date'];
    const csv = await this.exportToCSV(orders, fields);
    const xls = await this.exportToXLS(orders, headers, 'orders');

    return { csv, xls };
  }
}

export default new ExportService();