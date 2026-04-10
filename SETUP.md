# GramMitra Setup Guide

## Quick Start (Recommended)

### Option 1: Install and Run Everything

From the root directory, run:

```bash
# Install dependencies for both frontend and backend
npm run install:all

# Run both frontend and backend concurrently
npm run dev
```

This will start:
- Backend API on http://localhost:5000
- Frontend application on http://localhost:8080

### Option 2: Run Separately

#### Frontend Only
```bash
cd frontend
npm install
npm run dev
```

#### Backend Only
```bash
cd backend
npm install
npm run dev
```

## Detailed Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- npm (comes with Node.js)
- Git (for version control)

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start development server:
   ```bash
   npm run dev
   ```

4. Open your browser and visit: http://localhost:8080

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create environment file:
   ```bash
   cp .env.example .env
   ```

4. Edit `.env` file with your configuration (optional for now)

5. Start development server:
   ```bash
   npm run dev
   ```

6. Backend API will be available at: http://localhost:5000

## Project Structure

```
flux-app-suite-main/
├── frontend/                 # React + Vite frontend
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/          # Page components
│   │   ├── hooks/          # Custom hooks
│   │   ├── lib/            # Utilities
│   │   └── assets/         # Static assets
│   ├── public/             # Public files
│   └── package.json        # Frontend dependencies
│
├── backend/                 # Node.js + Express backend
│   ├── src/
│   │   ├── routes/         # API routes
│   │   ├── controllers/    # Route controllers
│   │   ├── models/         # Data models
│   │   ├── middleware/     # Custom middleware
│   │   └── server.js       # Server entry point
│   ├── .env.example        # Environment template
│   └── package.json        # Backend dependencies
│
├── package.json            # Root package for running both
├── README.md              # Main documentation
└── SETUP.md              # This file

```

## Available Scripts

### Root Directory

- `npm run install:all` - Install dependencies for both frontend and backend
- `npm run dev` - Run both frontend and backend concurrently
- `npm run dev:frontend` - Run only frontend
- `npm run dev:backend` - Run only backend
- `npm run build:frontend` - Build frontend for production
- `npm run start:backend` - Start backend in production mode

### Frontend Directory

- `npm run dev` - Start development server (port 8080)
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

### Backend Directory

- `npm run dev` - Start development server with auto-reload (port 5000)
- `npm start` - Start production server

## Development Workflow

1. **First Time Setup:**
   ```bash
   # From root directory
   npm run install:all
   ```

2. **Daily Development:**
   ```bash
   # From root directory - runs both frontend and backend
   npm run dev
   ```

3. **Frontend Only Development:**
   ```bash
   cd frontend
   npm run dev
   ```

4. **Backend Only Development:**
   ```bash
   cd backend
   npm run dev
   ```

## Troubleshooting

### Port Already in Use

If you get an error that port 8080 or 5000 is already in use:

**Windows:**
```powershell
# Find process using port
netstat -ano | findstr :8080
# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F
```

**Mac/Linux:**
```bash
# Find and kill process using port
lsof -ti:8080 | xargs kill -9
```

### Module Not Found Errors

If you encounter module not found errors:

```bash
# Clear node_modules and reinstall
cd frontend
rm -rf node_modules package-lock.json
npm install

cd ../backend
rm -rf node_modules package-lock.json
npm install
```

### TypeScript Errors in Frontend

Make sure all dependencies are installed:
```bash
cd frontend
npm install
```

## Next Steps

1. **Configure Backend Environment:**
   - Copy `backend/.env.example` to `backend/.env`
   - Update with your database credentials and API keys

2. **Set Up Database:**
   - Install and configure your preferred database (PostgreSQL, MongoDB, etc.)
   - Update connection settings in `backend/.env`

3. **Connect Frontend to Backend:**
   - Update API endpoint in frontend if needed
   - Configure CORS settings in backend

4. **Add Features:**
   - Backend: Create routes in `backend/src/routes/`
   - Backend: Add controllers in `backend/src/controllers/`
   - Frontend: Add pages in `frontend/src/pages/`
   - Frontend: Add components in `frontend/src/components/`

## Additional Resources

- React Documentation: https://react.dev
- Vite Documentation: https://vitejs.dev
- Express Documentation: https://expressjs.com
- shadcn/ui Components: https://ui.shadcn.com

## Support

For issues or questions, please create an issue in the project repository.
