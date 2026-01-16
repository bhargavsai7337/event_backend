import { Request, Response, NextFunction } from 'express';
import Event from '../models/Event';
import Ticket from '../models/Ticket';
import EventStats from '../models/EventStats';
import Organiser from '../models/Organiser';
import { Op } from 'sequelize';
import moment from 'moment';

export class DashboardController {
  // Event Dashboard
  public static getEventDashboard = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { event_id } = req.params;
      const numDays = parseInt(req.query.days as string) || 20;

      const event = await Event.findByPk(event_id, {
        include: [{ model: Ticket, as: 'tickets' }]
      }) as any;

      if (!event) {
        res.status(404).json({ status: 'error', message: 'Event not found' });
        return;
      }

      // Get stats for last N days
      const startDate = moment().subtract(numDays, 'days').toDate();
      const chartData = await EventStats.findAll({
        where: {
          event_id: parseInt(event_id),
          date: { [Op.gte]: startDate }
        },
        order: [['date', 'ASC']]
      });

      // Fill in missing dates
      const result: any[] = [];
      for (let i = 0; i < numDays; i++) {
        const date = moment().subtract(numDays - i - 1, 'days');
        const dateStr = date.format('YYYY-MM-DD');
        
        const dayStats = chartData.find(s => moment(s.date).format('YYYY-MM-DD') === dateStr);
        
        result.push({
          date: dateStr,
          views: dayStats?.views || 0,
          unique_views: dayStats?.unique_views || 0,
          sales_volume: parseFloat((dayStats?.sales_volume || 0).toString()) + parseFloat((dayStats?.organiser_fees_volume || 0).toString()),
          tickets_sold: dayStats?.tickets_sold || 0
        });
      }

      // Ticket sales data
      const ticketData = (event.tickets || []).map((ticket: any) => ({
        value: ticket.quantity_sold,
        label: ticket.title
      }));

      // Calculate summary stats
      const totalRevenue = parseFloat(event.sales_volume.toString()) + parseFloat(event.organiser_fees_volume.toString());
      const totalTicketsSold = (event.tickets || []).reduce((sum: number, ticket: any) => sum + ticket.quantity_sold, 0);
      const totalAttendees = await event.$count('attendees', { where: { is_cancelled: false } });

      res.json({
        status: 'success',
        data: {
          event: {
            id: event.id,
            title: event.title,
            start_date: event.start_date,
            end_date: event.end_date,
            is_live: event.isHappeningNow()
          },
          chart_data: result,
          ticket_data: ticketData,
          summary: {
            total_revenue: totalRevenue,
            total_tickets_sold: totalTicketsSold,
            total_attendees: totalAttendees
          }
        }
      });
    } catch (error) {
      next(error);
    }
  };

  // Organiser Dashboard
  public static getOrganiserDashboard = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { organiser_id } = req.params;

      const organiser = await Organiser.findByPk(organiser_id, {
        include: [{ model: Event, as: 'events' }]
      }) as any;

      if (!organiser) {
        res.status(404).json({ status: 'error', message: 'Organiser not found' });
        return;
      }

      // Upcoming events
      const upcomingEvents = organiser.events.filter((event: any) => 
        moment(event.end_date).isAfter(moment())
      );

      // Calendar events for dashboard
      const calendarEvents = organiser.events.map((event: any) => ({
        title: event.title,
        start: moment(event.start_date).toISOString(),
        end: moment(event.end_date).toISOString(),
        url: `/events/${event.id}/dashboard`,
        color: '#4E558F'
      }));

      // Calculate statistics
      const totalEvents = organiser.events.length;
      const totalRevenue = organiser.events.reduce((sum: number, event: any) => 
        sum + parseFloat(event.sales_volume.toString()) + parseFloat(event.organiser_fees_volume.toString()), 
        0
      );

      res.json({
        status: 'success',
        data: {
          organiser: {
            id: organiser.id,
            name: organiser.name,
            email: organiser.email
          },
          upcoming_events: upcomingEvents,
          calendar_events: calendarEvents,
          statistics: {
            total_events: totalEvents,
            upcoming_events_count: upcomingEvents.length,
            total_revenue: totalRevenue
          }
        }
      });
    } catch (error) {
      next(error);
    }
  };
}
