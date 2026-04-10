# Setup Instructions for Enhanced Features

## Quick Start Guide

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Step 1: Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### Step 2: Environment Setup

Make sure your `backend/.env` file has:
```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
PORT=5000
```

### Step 3: Create Admin Account

Run the admin creation script:

```bash
cd backend
node createAdmin.js
```

This will create an admin account with:
- **Email**: admin@gov.in
- **Password**: admin123
- **Role**: admin

**Important**: Change the password after first login!

### Step 4: Start Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### Step 5: Access the Application

- **Citizen Portal**: http://localhost:8080
- **Officer Portal**: http://localhost:8080/officer/login

## Testing the Features

### 1. Test Officer Login
1. Go to http://localhost:8080/officer/login
2. Login with:
   - Email: admin@gov.in
   - Password: admin123
3. You should see the Officer Dashboard

### 2. Create Additional Officers
1. In the Officer Dashboard, go to "User Management" tab
2. Click "Add Officer"
3. Fill in the form:
   - Name: Test Officer
   - Email: officer1@gov.in
   - Employee ID: OFF001
   - Password: officer123
   - Department: Public Works
   - Role: officer
4. Click "Add Officer"

### 3. Test Complaint Management
1. Login as a citizen (create account if needed)
2. Submit a grievance with:
   - Photos (use instant capture or upload)
   - Voice note
   - Files (optional)
3. Login as officer
4. View the complaint in the dashboard
5. Click "View" to see details
6. Add a response with voice note
7. Update status to "In Progress"
8. Add another response
9. Update status to "Resolved"

### 4. Test Feedback System
1. Login as citizen
2. Go to dashboard
3. Find the resolved grievance
4. Submit feedback:
   - Rating (1-5 stars)
   - Description
   - Voice note
5. Login as officer
6. View the complaint
7. See the feedback at the bottom

### 5. Test Analytics
1. Login as officer/admin
2. Go to "Analytics" tab
3. View:
   - Total statistics
   - Status distribution
   - Category distribution
   - Top villages
   - Average ratings

## Features Checklist

### ✅ Backend Features
- [x] Officer model with roles
- [x] Enhanced Grievance model
- [x] File upload middleware (multer)
- [x] Officer authentication API
- [x] Complaint management API
- [x] Analytics API
- [x] Feedback API
- [x] JWT authentication for officers
- [x] Role-based access control

### ✅ Frontend Features
- [x] Officer login page
- [x] Officer dashboard with tabs
- [x] Complaint list with filters
- [x] Complaint detail view
- [x] Status management
- [x] Officer response interface
- [x] Voice recording
- [x] Photo capture/upload
- [x] Analytics dashboard
- [x] User management interface
- [x] Feedback system
- [x] Responsive design

## API Testing with Postman/cURL

### 1. Officer Login
```bash
curl -X POST http://localhost:5000/api/officers/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@gov.in",
    "password": "admin123"
  }'
```

### 2. Get All Complaints
```bash
curl -X GET http://localhost:5000/api/complaints \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 3. Get Analytics
```bash
curl -X GET http://localhost:5000/api/complaints/analytics/stats \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 4. Update Complaint Status
```bash
curl -X PUT http://localhost:5000/api/complaints/COMPLAINT_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "status": "in-progress"
  }'
```

### 5. Add Officer Remark
```bash
curl -X POST http://localhost:5000/api/complaints/COMPLAINT_ID/remarks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "message": "We are looking into this issue",
    "voiceNote": null
  }'
```

## Troubleshooting

### Issue: "Cannot find module"
**Solution**: Run `npm install` in both backend and frontend directories

### Issue: "MongoDB connection error"
**Solution**: 
1. Check if MongoDB is running
2. Verify MONGODB_URI in .env file
3. Check network connection (if using Atlas)

### Issue: "Port 5000 already in use"
**Solution**: 
1. Kill the process using port 5000
2. Or change PORT in backend/.env

### Issue: "CORS error"
**Solution**: 
1. Check if backend is running
2. Verify API URLs in frontend code
3. Check CORS configuration in backend/src/server.js

### Issue: "Token expired"
**Solution**: 
1. Logout and login again
2. Check JWT_SECRET in .env
3. Tokens expire after 30 days

### Issue: "File upload fails"
**Solution**: 
1. Check file size (max 10MB)
2. Verify MIME type is allowed
3. Check browser console for errors

## Database Inspection

### View Officers in MongoDB
```javascript
// MongoDB Shell
use your_database_name
db.officers.find().pretty()
```

### View Grievances
```javascript
db.grievances.find().pretty()
```

### Count Statistics
```javascript
// Total complaints
db.grievances.countDocuments()

// By status
db.grievances.aggregate([
  { $group: { _id: "$status", count: { $sum: 1 } } }
])
```

## Production Deployment Notes

### Environment Variables
Set these in production:
- `NODE_ENV=production`
- `MONGODB_URI=production_db_uri`
- `JWT_SECRET=strong_random_secret`
- `FRONTEND_URL=your_frontend_domain`

### Security Checklist
- [ ] Change default admin password
- [ ] Use strong JWT secret
- [ ] Enable HTTPS
- [ ] Set up proper CORS origins
- [ ] Implement rate limiting
- [ ] Add request validation
- [ ] Set up logging
- [ ] Configure backups
- [ ] Use environment-specific configs

### Performance Optimization
- [ ] Enable compression
- [ ] Use CDN for static assets
- [ ] Implement caching
- [ ] Optimize images
- [ ] Use database indexes
- [ ] Set up load balancing

## Additional Resources

- [MongoDB Documentation](https://docs.mongodb.com/)
- [Express.js Guide](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [JWT Documentation](https://jwt.io/)
- [Multer Documentation](https://github.com/expressjs/multer)

## Support & Contribution

For issues or questions:
1. Check this documentation
2. Review console logs
3. Check network requests
4. Verify API responses

---

**Happy Coding! 🚀**
