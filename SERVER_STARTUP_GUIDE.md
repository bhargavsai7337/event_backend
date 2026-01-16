# 🚀 Backend Server Startup Guide

## **Quick Start**

### **Option 1: Using npm script (Recommended)**

```bash
cd backend
npm run dev
```

### **Option 2: Using PowerShell script**

```powershell
cd backend
.\start-server.ps1
```

### **Option 3: Direct Node.js**

```bash
cd backend
npm run build
npm start
```

---

## **Prerequisites**

1. ✅ **Node.js** (v14 or higher)
2. ✅ **MySQL Database** running
3. ✅ **Dependencies** installed (`npm install`)

---

## **Environment Configuration**

Create a `.env` file in the `backend` directory with:

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=eventbookingplus
DB_USER=root
DB_PASSWORD=attendize

# Server
PORT=3000
NODE_ENV=development

# JWT
JWT_SECRET=your-secret-key
SESSION_SECRET=your-session-secret

# CORS
CORS_ORIGIN=http://localhost:3001
```

---

## **Server Endpoints**

Once running, the server will be available at:

- **Base URL:** `http://localhost:3000`
- **Health Check:** `http://localhost:3000/health`
- **API Base:** `http://localhost:3000/api`

### **Available API Endpoints:**

- `/api/auth/*` - Authentication
- `/api/events/*` - Events
- `/api/tickets/*` - Tickets
- `/api/orders/*` - Orders
- `/api/attendees/*` - Attendees
- `/api/organisers/*` - Organisers
- `/api/theatres/*` - Theatres
- `/api/public/*` - Public/Checkout
- And 15+ more route groups...

**Total: 115+ endpoints**

---

## **Troubleshooting**

### **Database Connection Error**

If you see database connection errors:

1. Ensure MySQL is running
2. Check database credentials in `.env`
3. Verify database exists: `CREATE DATABASE eventbookingplus;`

### **Port Already in Use**

If port 3000 is already in use:

```bash
# Change PORT in .env file
PORT=3001
```

Or kill the process using port 3000:

```powershell
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### **TypeScript Errors**

```bash
npm run build
# Fix any TypeScript errors
```

### **Missing Dependencies**

```bash
npm install
```

---

## **Server Logs**

The server will output:
- ✅ Database connection status
- ✅ Model synchronization status
- ✅ Server start confirmation
- ✅ All incoming requests (in development mode)

---

## **Production Mode**

For production:

```bash
npm run build
NODE_ENV=production npm start
```

---

**Status: ✅ Ready to start**

**Total Endpoints: 115+**  
**Total Controllers: 24**  
**Total Models: 19**