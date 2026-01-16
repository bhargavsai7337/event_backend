// Export all models and establish relationships
import User from './User';
import Event from './Event';
import Order from './Order';
import Attendee from './Attendee';
import Ticket from './Ticket';
import Organiser from './Organiser';
import Account from './Account';
import Question from './Question';
import QuestionOption from './QuestionOption';
import QuestionAnswer from './QuestionAnswer';
import EventAccessCodes from './EventAccessCodes';
import OrderItem from './OrderItem';
import ReservedTickets from './ReservedTickets';
import PaymentGateway from './PaymentGateway';
import EventStats from './EventStats';
import TheatreRequest from './TheatreRequest';
import TheatreSeat from './TheatreSeat';
import MarketingCommunicationList from './MarketingCommunicationList';


// Define relationships

// User relationships
User.belongsTo(Account, { foreignKey: 'account_id', as: 'account' });
Account.hasMany(User, { foreignKey: 'account_id', as: 'users' });

// Account relationships
Account.hasMany(Order, { foreignKey: 'account_id', as: 'orders' });
Account.hasMany(Organiser, { foreignKey: 'account_id', as: 'organisers' });
Account.hasMany(Event, { foreignKey: 'account_id', as: 'events' });

// Event relationships
Event.belongsTo(Organiser, { foreignKey: 'organiser_id', as: 'organiser' });
Event.belongsTo(Account, { foreignKey: 'account_id', as: 'account' });
Event.hasMany(Ticket, { foreignKey: 'event_id', as: 'tickets' });
Event.hasMany(Order, { foreignKey: 'event_id', as: 'orders' });
Event.hasMany(Attendee, { foreignKey: 'event_id', as: 'attendees' });
Event.hasMany(EventAccessCodes, { foreignKey: 'event_id', as: 'accessCodes' });

// Order relationships
Order.belongsTo(Event, { foreignKey: 'event_id', as: 'event' });
Order.belongsTo(Account, { foreignKey: 'account_id', as: 'account' });
Order.hasMany(Attendee, { foreignKey: 'order_id', as: 'attendees' });
Order.hasMany(OrderItem, { foreignKey: 'order_id', as: 'orderItems' });
OrderItem.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });

// Attendee relationships
Attendee.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });
Attendee.belongsTo(Event, { foreignKey: 'event_id', as: 'event' });
Attendee.belongsTo(Ticket, { foreignKey: 'ticket_id', as: 'ticket' });
Attendee.belongsTo(Account, { foreignKey: 'account_id', as: 'account' });
Attendee.hasMany(QuestionAnswer, { foreignKey: 'attendee_id', as: 'answers' });

// Ticket relationships
Ticket.belongsTo(Event, { foreignKey: 'event_id', as: 'event' });
Ticket.belongsTo(Account, { foreignKey: 'account_id', as: 'account' });
Ticket.hasMany(Attendee, { foreignKey: 'ticket_id', as: 'attendees' });
Ticket.hasMany(ReservedTickets, { foreignKey: 'ticket_id', as: 'reservedTickets' });

// Organiser relationships
Organiser.belongsTo(Account, { foreignKey: 'account_id', as: 'account' });
Organiser.hasMany(Event, { foreignKey: 'organiser_id', as: 'events' });
Organiser.hasMany(TheatreRequest, { foreignKey: 'organiser_id', as: 'theatreRequests' });

// Question relationships
Question.belongsTo(Account, { foreignKey: 'account_id', as: 'account' });
Question.hasMany(QuestionOption, { foreignKey: 'question_id', as: 'options' });
Question.hasMany(QuestionAnswer, { foreignKey: 'question_id', as: 'answers' });
QuestionOption.belongsTo(Question, { foreignKey: 'question_id', as: 'question' });
QuestionAnswer.belongsTo(Question, { foreignKey: 'question_id', as: 'question' });
QuestionAnswer.belongsTo(Attendee, { foreignKey: 'attendee_id', as: 'attendee' });

// Event Access Codes
EventAccessCodes.belongsTo(Event, { foreignKey: 'event_id', as: 'event' });

// Reserved Tickets
ReservedTickets.belongsTo(Ticket, { foreignKey: 'ticket_id', as: 'ticket' });

// Event Stats
EventStats.belongsTo(Event, { foreignKey: 'event_id', as: 'event' });
Event.hasMany(EventStats, { foreignKey: 'event_id', as: 'stats' });

export {
  User,
  Event,
  Order,
  Attendee,
  Ticket,
  Organiser,
  Account,
  Question,
  QuestionOption,
  QuestionAnswer,
  EventAccessCodes,
  OrderItem,
  ReservedTickets,
  PaymentGateway,
  EventStats
};