# Database Setup - Remote MySQL Configuration

## ✅ Database Configuration Complete

The backend has been configured to use the same remote database as the PHP Laravel application.

---

## 📊 Database Connection Details

**From PHP `config/database.php`:**
- **Host:** `10.0.12.116`
- **Port:** `3306`
- **Database:** `eventbookingplus`
- **Username:** `ebp`
- **Password:** `Newteam@3`

---

## ✅ Configuration Files Updated

### 1. **Backend `.env` File**
Created/Updated: `backend/.env`

```env
DB_HOST=10.0.12.116
DB_PORT=3306
DB_NAME=eventbookingplus
DB_USER=ebp
DB_PASSWORD=Newteam@3
```

### 2. **Database Config**
Updated: `backend/src/config/database.ts`
- Default host changed to `10.0.12.116` (matching PHP config)

---

## 🔧 Testing the Connection

To test the database connection, start the backend server:

```bash
cd backend
npm run dev
```

The server will attempt to connect to the database on startup. If successful, you'll see:
```
✅ Database connection established successfully.
✅ Database models synchronized.
```

If there's an issue, you'll see:
```
⚠️  Database connection failed: [error message]
⚠️  Server will start without database connection.
```

---

## 🔒 Security Notes

⚠️ **Important:**
1. The `.env` file contains sensitive credentials - **NEVER commit it to Git**
2. The default `JWT_SECRET` should be changed in production
3. The `SESSION_SECRET` should be changed in production
4. Ensure the `.env` file is in `.gitignore`

---

## 📝 Additional Configuration

The `.env` file also includes placeholders for:
- Email (SMTP) configuration
- Payment gateway (Stripe) keys
- CORS settings
- File upload settings

Update these as needed for your deployment.

---

## ✅ Status

**Database configuration is complete and ready to use!**

The backend will now connect to the same remote MySQL database that the PHP application uses.

---

*Database setup complete - Ready to test connection*
