import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import grievanceRoutes from './routes/grievanceRoutes.js';
import officerRoutes from './routes/officerRoutes.js';
import complaintRoutes from './routes/complaintRoutes.js';
import schemeRoutes from './routes/schemeRoutes.js';

dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' })); // Increased limit for audio data
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to GramMitra API' });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Auth routes
app.use('/api/auth', authRoutes);

// Grievance routes (citizen)
app.use('/api/grievances', grievanceRoutes);

// Officer routes
app.use('/api/officers', officerRoutes);

// Complaint management routes (officer)
app.use('/api/complaints', complaintRoutes);

// Scheme routes (public + officer)
app.use('/api/schemes', schemeRoutes);

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Server is running on port ${PORT}`);
  console.log(`📍 API URL: http://localhost:${PORT}`);
  console.log(`📍 For emulator: http://10.0.2.2:${PORT}`);
  console.log(`✅ Ready to accept requests!\n`);
});
