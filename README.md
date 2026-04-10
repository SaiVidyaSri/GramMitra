# GramMitra - Empowering Rural India

A digital platform for rural governance, government schemes, and village development.

## Project Structure

```
flux-app-suite-main/
├── frontend/          # React + Vite frontend application
└── backend/           # Node.js + Express backend API
```

## Getting Started

### Frontend Setup

Navigate to the frontend directory:
```bash
cd frontend
```

Install dependencies:
```bash
npm install
```

Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:8080`

### Backend Setup

Navigate to the backend directory:
```bash
cd backend
```

Install dependencies:
```bash
npm install
```

Create a `.env` file:
```bash
cp .env.example .env
```

Start the development server:
```bash
npm run dev
```

The backend API will be available at `http://localhost:5000`

## Technologies Used

### Frontend
- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS
- React Router
- React Query

### Backend
- Node.js
- Express.js
- CORS
- dotenv

## Deployment

You can deploy this project using any hosting service that supports:
- Frontend: Static sites (Vercel, Netlify, GitHub Pages)
- Backend: Node.js hosting (Heroku, Railway, Render, AWS, etc.)

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request
