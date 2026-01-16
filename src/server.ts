import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import dotenv from 'dotenv';
import session from 'express-session';

// Load environment variables FIRST
dotenv.config();

// Import database config BEFORE models
import { sequelize } from './config/database';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

// Import routes
import authRoutes from './routes/auth.routes';
import eventRoutes from './routes/event.routes';
import attendeeRoutes from './routes/attendee.routes';
import orderRoutes from './routes/order.routes';
import ticketRoutes from './routes/ticket.routes';
import organiserRoutes from './routes/organiser.routes';
import userRoutes from './routes/user.routes';
import theatreRoutes from './routes/theatre.routes';
import checkoutRoutes from './routes/checkout.routes';
import accessCodeRoutes from './routes/accesscode.routes';
import surveyRoutes from './routes/survey.routes';
import imageRoutes from './routes/image.routes';
import dashboardRoutes from './routes/dashboard.routes';
import customizeRoutes from './routes/customize.routes';
import publicRoutes from './routes/public.routes';
import checkinRoutes from './routes/checkin.routes';
import organiserEventsRoutes from './routes/organiser-events.routes';
import accountRoutes from './routes/account.routes';
import organiserCustomizeRoutes from './routes/organiser-customize.routes';
import theatreSeatsRoutes from './routes/theatre-seats.routes';
import theatreRequestRoutes from './routes/theatre-request.routes';
import widgetsRoutes from './routes/widgets.routes';
import marketingRoutes from './routes/marketing.routes';
import promoteRoutes from './routes/promote.routes';

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());
app.use(compression());

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true
}));

// Session middleware
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-session-key-change-this',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/attendees', attendeeRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/organisers', organiserRoutes);
app.use('/api/users', userRoutes);
app.use('/api/theatres', theatreRoutes);
app.use('/api/public', checkoutRoutes);
app.use('/api', accessCodeRoutes);
app.use('/api', surveyRoutes);
app.use('/api', imageRoutes);
app.use('/api', dashboardRoutes);
app.use('/api', customizeRoutes);
app.use('/api/public', publicRoutes);
app.use('/api', checkinRoutes);
app.use('/api', organiserEventsRoutes);
app.use('/api', accountRoutes);
app.use('/api', organiserCustomizeRoutes);
app.use('/api', theatreSeatsRoutes);
app.use('/api', theatreRequestRoutes);
app.use('/api', widgetsRoutes);
app.use('/api', marketingRoutes);
app.use('/api', promoteRoutes);

// Serve uploaded files
app.use('/uploads', express.static('uploads'));

// Error handling middleware (must be last)
app.use(notFoundHandler);
app.use(errorHandler);

// Database connection and server start
const startServer = async () => {
  try {
    // Test database connection
    try {
      await sequelize.authenticate();
      console.log('✅ Database connection established successfully.');

      // Sync database models (set force: false in production, use migrations instead)
      if (process.env.NODE_ENV === 'development') {
        await sequelize.sync({ alter: false });
        console.log('✅ Database models synchronized.');
      }
    } catch (dbError: any) {
      console.warn('⚠️  Database connection failed:', dbError.message);
      console.warn('⚠️  Server will start without database connection.');
      console.warn('⚠️  Some features may not work until database is configured.');
    }

    // Start server (even if database connection failed)
    app.listen(PORT, () => {
      console.log('');
      console.log('═══════════════════════════════════════════════════');
      console.log('  🚀 Event Booking Plus Backend Server');
      console.log('═══════════════════════════════════════════════════');
      console.log(`✅ Server is running on port ${PORT}`);
      console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 Health check: http://localhost:${PORT}/health`);
      console.log(`🌐 API Base: http://localhost:${PORT}/api`);
      console.log('═══════════════════════════════════════════════════');
      console.log('');
    });
  } catch (error: any) {
    console.error('❌ Unable to start server:', error);
    console.error('Error details:', error.message);
    if (error.stack) {
      console.error('Stack trace:', error.stack);
    }
    process.exit(1);
  }
};

startServer();

export default app;