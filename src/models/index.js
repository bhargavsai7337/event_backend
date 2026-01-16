const sequelize = require('../config/sequelize');

// Import all models
const Account = require('./Account');
const User = require('./User');
const Organiser = require('./Organiser');
const Event = require('./Event');
const Ticket = require('./Ticket');
const Order = require('./Order');
const OrderItem = require('./OrderItem');
const Attendee = require('./Attendee');
const Question = require('./Question');
const QuestionAnswer = require('./QuestionAnswer');
const Theatre = require('./Theatre');
const TheatreSeat = require('./TheatreSeat');
const TheatreRequest = require('./TheatreRequest');
const EventAccessCode = require('./EventAccessCode');
const Message = require('./Message');
const EventImage = require('./EventImage');
const Address = require('./Address');

// Define associations
// Account associations
Account.hasMany(User, { foreignKey: 'account_id', as: 'users' });
Account.hasMany(Organiser, { foreignKey: 'account_id', as: 'organisers' });
Account.hasMany(Event, { foreignKey: 'account_id', as: 'events' });
Account.hasMany(Order, { foreignKey: 'account_id', as: 'orders' });

// User associations
User.belongsTo(Account, { foreignKey: 'account_id', as: 'account' });

// Organiser associations
Organiser.belongsTo(Account, { foreignKey: 'account_id', as: 'account' });
Organiser.hasMany(Event, { foreignKey: 'organiser_id', as: 'events' });
Organiser.hasMany(Theatre, { foreignKey: 'organiser_id', as: 'theatres' });

// Event associations
Event.belongsTo(Account, { foreignKey: 'account_id', as: 'account' });
Event.belongsTo(Organiser, { foreignKey: 'organiser_id', as: 'organiser' });
Event.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Event.hasMany(Ticket, { foreignKey: 'event_id', as: 'tickets' });
Event.hasMany(Order, { foreignKey: 'event_id', as: 'orders' });
Event.hasMany(Attendee, { foreignKey: 'event_id', as: 'attendees' });
Event.hasMany(Message, { foreignKey: 'event_id', as: 'messages' });
Event.hasMany(EventImage, { foreignKey: 'event_id', as: 'images' });
Event.belongsToMany(Question, { through: 'event_question', as: 'questions' });
Event.hasMany(EventAccessCode, { foreignKey: 'event_id', as: 'accessCodes' });

// Ticket associations
Ticket.belongsTo(Event, { foreignKey: 'event_id', as: 'event' });
Ticket.belongsTo(Account, { foreignKey: 'account_id', as: 'account' });
Ticket.hasMany(Attendee, { foreignKey: 'ticket_id', as: 'attendees' });
Ticket.belongsToMany(EventAccessCode, { through: 'ticket_event_access_code', as: 'accessCodes' });

// Order associations
Order.belongsTo(Account, { foreignKey: 'account_id', as: 'account' });
Order.belongsTo(Event, { foreignKey: 'event_id', as: 'event' });
Order.hasMany(OrderItem, { foreignKey: 'order_id', as: 'orderItems' });
Order.hasMany(Attendee, { foreignKey: 'order_id', as: 'attendees' });

// OrderItem associations
OrderItem.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });

// Attendee associations
Attendee.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });
Attendee.belongsTo(Event, { foreignKey: 'event_id', as: 'event' });
Attendee.belongsTo(Ticket, { foreignKey: 'ticket_id', as: 'ticket' });
Attendee.belongsTo(Account, { foreignKey: 'account_id', as: 'account' });
Attendee.hasMany(QuestionAnswer, { foreignKey: 'attendee_id', as: 'questionAnswers' });

// Question associations
Question.belongsToMany(Event, { through: 'event_question', as: 'events' });
Question.hasMany(QuestionAnswer, { foreignKey: 'question_id', as: 'answers' });

// QuestionAnswer associations
QuestionAnswer.belongsTo(Question, { foreignKey: 'question_id', as: 'question' });
QuestionAnswer.belongsTo(Attendee, { foreignKey: 'attendee_id', as: 'attendee' });

// Theatre associations
Theatre.belongsTo(Organiser, { foreignKey: 'organiser_id', as: 'organiser' });
Theatre.hasMany(TheatreSeat, { foreignKey: 'theatre_id', as: 'seats' });
Theatre.hasMany(Event, { foreignKey: 'theatre_id', as: 'events' });

// TheatreSeat associations
TheatreSeat.belongsTo(Theatre, { foreignKey: 'theatre_id', as: 'theatre' });

// TheatreRequest associations
TheatreRequest.belongsTo(Organiser, { foreignKey: 'organiser_id', as: 'organiser' });

// Organiser Address association
Organiser.belongsTo(Address, { foreignKey: 'address_id', as: 'address' });

// EventImage associations
EventImage.belongsTo(Event, { foreignKey: 'event_id', as: 'event' });
EventImage.belongsTo(Account, { foreignKey: 'account_id', as: 'account' });
EventImage.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = {
  sequelize,
  Account,
  User,
  Organiser,
  Event,
  Ticket,
  Order,
  OrderItem,
  Attendee,
  Question,
  QuestionAnswer,
  Theatre,
  TheatreSeat,
  TheatreRequest,
  EventAccessCode,
  Message,
  EventImage,
  Address
};
