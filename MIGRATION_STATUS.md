# Migration Status: PHP Laravel to Node.js Backend

## ✅ Completed Endpoints

### Authentication
- ✅ POST `/api/auth/register` - User registration
- ✅ POST `/api/auth/login` - User login
- ✅ GET `/api/auth/me` - Get current user

### Events
- ✅ GET `/api/events` - List events
- ✅ GET `/api/events/:id` - Get event
- ✅ POST `/api/events` - Create event
- ✅ PUT `/api/events/:id` - Update event
- ✅ DELETE `/api/events/:id` - Delete event

### Tickets
- ✅ GET `/api/tickets` - List tickets
- ✅ GET `/api/tickets/:id` - Get ticket
- ✅ POST `/api/tickets` - Create ticket
- ✅ PUT `/api/tickets/:id` - Update ticket
- ✅ DELETE `/api/tickets/:id` - Delete ticket

### Orders
- ✅ GET `/api/orders` - List orders
- ✅ GET `/api/orders/:id` - Get order
- ✅ POST `/api/orders` - Create order
- ✅ PUT `/api/orders/:id` - Update order
- ✅ DELETE `/api/orders/:id` - Delete order

### Attendees
- ✅ GET `/api/attendees` - List attendees
- ✅ GET `/api/attendees/:id` - Get attendee
- ✅ POST `/api/attendees` - Create attendee
- ✅ PUT `/api/attendees/:id` - Update attendee
- ✅ DELETE `/api/attendees/:id` - Delete attendee
- ✅ POST `/api/attendees/:id/check-in` - Check in attendee

### Organisers
- ✅ GET `/api/organisers` - List organisers
- ✅ GET `/api/organisers/:id` - Get organiser
- ✅ POST `/api/organisers` - Create organiser
- ✅ PUT `/api/organisers/:id` - Update organiser
- ✅ DELETE `/api/organisers/:id` - Delete organiser

### Theatres
- ✅ GET `/api/theatres` - List theatres
- ✅ GET `/api/theatres/:id` - Get theatre
- ✅ GET `/api/theatres/available/:startDate/:endDate` - Get available theatres

---

## ❌ Missing Endpoints (Critical)

### Authentication & User Management
- ❌ POST `/api/auth/logout` - Logout user
- ❌ POST `/api/auth/forgot-password` - Forgot password
- ❌ POST `/api/auth/reset-password` - Reset password
- ❌ GET `/api/auth/confirm-email/:token` - Confirm email
- ❌ PUT `/api/users/:id` - Edit user (basic CRUD exists, but missing profile update)
- ❌ POST `/api/account/invite-user` - Invite user to account

### Events - Advanced Features
- ❌ GET `/api/events/:id/dashboard` - Event dashboard with stats
- ❌ POST `/api/events/:id/go-live` - Make event live
- ❌ POST `/api/events/:id/upload-image` - Upload event image
- ❌ GET `/api/events/:id/customize` - Get event customization
- ❌ POST `/api/events/:id/customize/order-page` - Customize order page
- ❌ POST `/api/events/:id/customize/design` - Customize event design
- ❌ POST `/api/events/:id/customize/ticket-design` - Customize ticket design
- ❌ POST `/api/events/:id/customize/social` - Customize social settings
- ❌ POST `/api/events/:id/customize/fees` - Customize fees
- ❌ POST `/api/events/:id/customize/seat-integration` - Configure seat integration
- ❌ GET `/api/events/:id/widgets` - Get event widgets
- ❌ GET `/api/events/:id/access-codes` - Get access codes
- ❌ POST `/api/events/:id/access-codes` - Create access code
- ❌ DELETE `/api/events/:id/access-codes/:codeId` - Delete access code

### Tickets - Advanced Features
- ❌ POST `/api/tickets/:id/pause` - Pause ticket sales
- ❌ POST `/api/tickets/order` - Update ticket display order

### Attendees - Advanced Features
- ❌ GET `/api/events/:id/attendees/print` - Print attendees list
- ❌ GET `/api/attendees/:id/export-ticket` - Export single ticket
- ❌ GET `/api/attendees/:id/ticket` - View attendee ticket
- ❌ GET `/api/events/:id/attendees/export/:format?` - Export attendees (CSV/XLS)
- ❌ GET `/api/attendees/:id/edit` - Show edit form (not just update)
- ❌ POST `/api/attendees/:id/edit` - Edit attendee
- ❌ POST `/api/attendees/:id/cancel` - Cancel attendee
- ❌ GET `/api/events/:id/attendees/message` - Show message form
- ❌ POST `/api/events/:id/attendees/message` - Message all attendees
- ❌ GET `/api/attendees/:id/message` - Show single attendee message form
- ❌ POST `/api/attendees/:id/message` - Message single attendee
- ❌ GET `/api/attendees/:id/resend-ticket` - Show resend ticket form
- ❌ POST `/api/attendees/:id/resend-ticket` - Resend ticket to attendee
- ❌ GET `/api/events/:id/attendees/invite` - Show invite form
- ❌ POST `/api/events/:id/attendees/invite` - Invite attendee
- ❌ GET `/api/events/:id/attendees/import` - Show import form
- ❌ POST `/api/events/:id/attendees/import` - Import attendees

### Orders - Advanced Features
- ❌ GET `/api/orders/:id` - Manage order (detailed view)
- ❌ POST `/api/orders/:id/resend` - Resend order confirmation
- ❌ GET `/api/orders/:id/edit` - Show edit order form
- ❌ POST `/api/orders/:id/edit` - Edit order
- ❌ POST `/api/orders/:id/cancel` - Cancel order
- ❌ POST `/api/orders/:id/mark-payment-received` - Mark payment received
- ❌ GET `/api/events/:id/orders/export/:format?` - Export orders
- ❌ GET `/api/orders/:id/message` - Show message order form
- ❌ POST `/api/orders/:id/message` - Message order

### Event Checkout Flow (Public Routes)
- ❌ GET `/api/public/events/:id` - Public event page (could be frontend)
- ❌ GET `/api/public/events/:id/embed` - Embedded event view
- ❌ GET `/api/public/events/:id/calendar.ics` - Download calendar ICS
- ❌ POST `/api/public/events/:id/contact-organiser` - Contact organiser
- ❌ POST `/api/public/events/:id/show-hidden-tickets` - Show hidden tickets
- ❌ GET `/api/public/events/:id/choose-ticket` - Choose tickets page
- ❌ POST `/api/public/events/:id/validate-tickets` - Validate ticket selection
- ❌ POST `/api/public/events/:id/save/ticket` - Save selected tickets
- ❌ POST `/api/public/events/:id/save/hold-token` - Save hold token
- ❌ POST `/api/public/events/:id/expire-hold-token` - Expire hold token
- ❌ POST `/api/public/events/:id/checkout/validate` - Validate order
- ❌ GET `/api/public/events/:id/checkout/payment` - Show payment page
- ❌ GET `/api/public/events/:id/checkout/create` - Show checkout page
- ❌ POST `/api/public/events/:id/checkout/create` - Create order
- ❌ GET `/api/public/orders/:orderReference` - Public order details
- ❌ GET `/api/public/orders/:orderReference/tickets` - Public order tickets

### Check-in Features
- ❌ GET `/api/events/:id/check-in` - Check-in interface
- ❌ POST `/api/events/:id/check-in/search` - Search for attendee to check in
- ❌ POST `/api/events/:id/check-in` - Check in attendee
- ❌ POST `/api/events/:id/qrcode-check-in` - QR code check-in
- ❌ POST `/api/events/:id/confirm-order-tickets/:orderId` - Confirm order tickets QR

### Surveys/Questions
- ❌ GET `/api/events/:id/surveys` - Get event surveys
- ❌ GET `/api/events/:id/questions` - Get event questions
- ❌ POST `/api/events/:id/questions` - Create question
- ❌ GET `/api/events/:id/questions/:questionId` - Get/edit question
- ❌ PUT `/api/events/:id/questions/:questionId` - Update question
- ❌ DELETE `/api/events/:id/questions/:questionId` - Delete question
- ❌ GET `/api/events/:id/questions/:questionId/answers` - Get question answers
- ❌ POST `/api/events/:id/questions/update-order` - Update question order
- ❌ GET `/api/events/:id/answers/export/:format?` - Export survey answers
- ❌ POST `/api/events/:id/questions/:questionId/enable` - Enable/disable question

### Organisers - Advanced Features
- ❌ GET `/api/organisers/:id/dashboard` - Organiser dashboard
- ❌ GET `/api/organisers/select` - Select organiser (list)
- ❌ GET `/api/organisers/:id/customize` - Get organiser customization
- ❌ POST `/api/organisers/:id/customize` - Update organiser
- ❌ POST `/api/organisers/:id/customize/page-design` - Customize page design
- ❌ POST `/api/organisers/:id/customize/payment` - Edit payment settings
- ❌ POST `/api/organisers/:id/customize/seat-integration` - Edit seat integration
- ❌ GET `/api/public/organisers/:id` - Public organiser page

### Theatres - Advanced Features
- ❌ POST `/api/theatres` - Create theatre
- ❌ PUT `/api/theatres/:id` - Update theatre
- ❌ DELETE `/api/theatres/:id` - Delete theatre
- ❌ POST `/api/theatres/:id/seats` - Create/update theatre seats
- ❌ GET `/api/organisers/:id/theatres/export/:format?` - Export theatres
- ❌ POST `/api/theatres/:id/toggle-status` - Toggle theatre status
- ❌ POST `/api/theatres/:id/sync-seats` - Sync seats

### Theatre Requests
- ❌ GET `/api/theatre-requests` - List theatre requests
- ❌ POST `/api/theatre-requests/:id/approve` - Approve request
- ❌ POST `/api/theatre-requests/:id/reject` - Reject request
- ❌ GET `/api/organisers/:id/theatre-requests/export/:format?` - Export requests

### Account Management
- ❌ GET `/api/account` - Get account details
- ❌ PUT `/api/account` - Update account
- ❌ POST `/api/account/edit-payment` - Edit account payment settings

### Marketing Communications
- ❌ GET `/api/events/:id/communications` - Get communications list
- ❌ GET `/api/events/:id/promote` - Get promotion settings

---

## ⚠️ Missing Models (Database)

- ❌ Account model
- ❌ EventImage model
- ❌ EventAccessCodes model
- ❌ Question model
- ❌ QuestionOption model
- ❌ QuestionAnswer model
- ❌ QuestionType model
- ❌ OrderItem model
- ❌ OrderSeat model
- ❌ EventSeat model
- ❌ TheatreSeat model
- ❌ TheatreRequest model
- ❌ EventAdditionalDetail model
- ❌ OrganiserAdditionalDetail model
- ❌ UserRole model
- ❌ PaymentGateway model
- ❌ AccountPaymentGateway model
- ❌ OrganiserPaymentGateway model
- ❌ Currency model
- ❌ OrderStatus model
- ❌ TicketStatus model
- ❌ MarketingCommunicationList model
- ❌ Message model
- ❌ Affiliate model
- ❌ EventStats model

---

## 📊 Migration Summary

### Core CRUD: ~60% Complete
- Basic CRUD operations for main entities: ✅
- Advanced features: ❌

### Key Missing Areas:
1. **Public Event/Checkout Flow** - 0% (may be handled by frontend)
2. **Event Customization** - 0%
3. **Survey/Question Management** - 0%
4. **Advanced Attendee Features** - 30% (basic CRUD only)
5. **Advanced Order Features** - 20% (basic CRUD only)
6. **Check-in System** - 20% (basic check-in only)
7. **File Uploads** - 0%
8. **Email Notifications** - 0%
9. **Export Functionality** - 0%
10. **Payment Processing Integration** - 0%
11. **Access Codes** - 0%
12. **Widgets** - 0%

---

## 🎯 Priority Recommendations

### High Priority (Core Business Logic)
1. ✅ Event checkout flow endpoints (if not handled by frontend)
2. ✅ Order payment processing
3. ✅ Advanced attendee management (message, export, resend tickets)
4. ✅ Advanced order management (cancel, refund, export)
5. ✅ File upload for event images
6. ✅ Check-in system with QR code support
7. ✅ Survey/question management

### Medium Priority (Important Features)
1. ✅ Event customization endpoints
2. ✅ Access codes management
3. ✅ Export functionality (CSV/XLS)
4. ✅ Email notifications
5. ✅ Password reset flow
6. ✅ Account management

### Low Priority (Nice to Have)
1. ✅ Widget management
2. ✅ Marketing communications
3. ✅ Advanced theatre features
4. ✅ Organiser customization

---

## 📝 Notes

- Many web routes in Laravel return views - these should be handled by React frontend
- Public routes may be better served by frontend with API data
- File uploads need multer middleware setup
- Email functionality requires SMTP configuration
- Payment gateway integration needs to be added
- Export functionality requires CSV/Excel generation libraries