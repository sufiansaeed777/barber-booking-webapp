# Troubleshooting Guide

## No Time Slots Available Issue

If you're seeing "No available slots for this date" for every date, follow these steps:

### 1. Check if Backend is Running
```bash
cd backend
npm run dev
```
You should see: `API ➜ http://localhost:5002`

### 2. Check MongoDB Connection
Make sure MongoDB is running:
```bash
# Windows
net start MongoDB

# Mac/Linux
sudo systemctl status mongod
```

### 3. Seed Services to Database
If you haven't added services to the database yet:
```bash
cd backend
node seed-services.js
```

### 4. Test the API Endpoints

Test if services are loading:
```bash
curl http://localhost:5002/api/services
```

Test if appointments endpoint works:
```bash
curl http://localhost:5002/api/appointments/available-slots/2025-06-21/s1
```

### 5. Check Browser Console
Open browser DevTools (F12) and check:
- Network tab for failed requests
- Console for JavaScript errors

### 6. Common Fixes

**Backend not running:**
```bash
cd backend
npm run dev
```

**MongoDB not running:**
```bash
# Start MongoDB service
mongod
```

**No services in database:**
```bash
cd backend
node seed-services.js
```

**Wrong service ID format:**
- The frontend might be using mock service IDs (s1, s2, etc.)
- Real MongoDB IDs look like: `6789abc123def456789`
- The system falls back to mock data if API fails

### 7. Quick Test
1. Open browser console
2. Run this:
```javascript
fetch('/api/appointments/available-slots/2025-06-25/test')
  .then(r => r.json())
  .then(console.log)
```

If you get a 404 or network error, the backend isn't running properly.

### 8. Nuclear Option
If nothing works, restart everything:
```bash
# Terminal 1
cd backend
npm run dev

# Terminal 2
cd client
npm run dev
```

Then try booking again.