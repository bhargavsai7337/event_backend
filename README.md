# Event Booking Plus - Backend API

Node.js/Express backend API for Event Booking Plus, migrated from Laravel/PHP.

## Features

- **Authentication & Authorization**: JWT-based authentication
- **Event Management**: Create, read, update, delete events
- **Ticket Management**: Manage tickets for events
- **Order Processing**: Handle ticket orders
- **Attendee Management**: Manage event attendees with check-in functionality
- **Organiser Management**: Multi-organiser support
- **Theatre/Seating Support**: Theatre and seating management
- **RESTful API**: Clean REST API endpoints

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **ORM**: Sequelize
- **Database**: MySQL (compatible with existing Laravel database)
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: express-validator

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- MySQL database (existing Laravel database can be used)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Copy `.env.example` to `.env` and configure:
```bash
cp .env.example .env
```

3. Update `.env` with your database credentials and settings.

4. Build TypeScript:
```bash
npm run build
```

5. Run the server:
```bash
# Development mode (with hot reload)
npm run dev

# Production mode
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Events
- `GET /api/events` - List all events
- `GET /api/events/:id` - Get event by ID
- `POST /api/events` - Create new event
- `PUT /api/events/:id` - Update event
- `DELETE /api/events/:id` - Delete event

### Tickets
- `GET /api/tickets` - List tickets
- `GET /api/tickets/:id` - Get ticket by ID
- `POST /api/tickets` - Create ticket
- `PUT /api/tickets/:id` - Update ticket
- `DELETE /api/tickets/:id` - Delete ticket

### Orders
- `GET /api/orders` - List orders
- `GET /api/orders/:id` - Get order by ID
- `POST /api/orders` - Create order
- `PUT /api/orders/:id` - Update order
- `DELETE /api/orders/:id` - Delete order

### Attendees
- `GET /api/attendees` - List attendees
- `GET /api/attendees/:id` - Get attendee by ID
- `POST /api/attendees` - Create attendee
- `PUT /api/attendees/:id` - Update attendee
- `POST /api/attendees/:id/check-in` - Check in attendee

### Organisers
- `GET /api/organisers` - List organisers
- `GET /api/organisers/:id` - Get organiser by ID
- `POST /api/organisers` - Create organiser
- `PUT /api/organisers/:id` - Update organiser
- `DELETE /api/organisers/:id` - Delete organiser

### Theatres
- `GET /api/theatres` - List theatres
- `GET /api/theatres/:id` - Get theatre by ID
- `GET /api/theatres/available/:startDate/:endDate` - Get available theatres

## Project Structure

```
backend/
├── src/
│   ├── config/          # Configuration files
│   │   └── database.ts  # Database configuration
│   ├── controllers/     # Request handlers
│   ├── middleware/      # Express middleware
│   ├── models/          # Sequelize models
│   ├── routes/          # API routes
│   └── server.ts        # Application entry point
├── dist/                # Compiled JavaScript (generated)
├── package.json
├── tsconfig.json
└── README.md
```

## Database

The backend uses the same MySQL database as the Laravel application. Sequelize models map to the existing Laravel database tables.

### Models
- User
- Event
- Ticket
- Order
- Attendee
- Organiser
- (More models can be added as needed)

## Authentication

All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

Tokens are obtained via the login endpoint and expire after 7 days (configurable).

## Development

```bash
# Run in development mode with hot reload
npm run dev

# Build for production
npm run build

# Run production build
npm start
```

## Environment Variables

See `.env.example` for all available environment variables.

## Migration Status

This backend has been migrated from Laravel and includes:
- ✅ Core models (User, Event, Order, Ticket, Attendee, Organiser)
- ✅ Authentication & Authorization
- ✅ CRUD operations for main entities
- ✅ Basic business logic
- ⏳ Additional features can be migrated as needed

## Next Steps

- Add more models as needed (Account, Theatre, etc.)
- Implement additional business logic from Laravel controllers
- Add file upload handling
- Implement email notifications
- Add comprehensive error handling
- Add API documentation (Swagger/OpenAPI)
- Add unit and integration tests

## License

Same as the main project.