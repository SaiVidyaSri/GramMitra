# GramMitra Frontend

Frontend application for GramMitra - A digital platform for rural governance, government schemes, and village development.

## Tech Stack

- **Framework**: React 18
- **Build Tool**: Vite
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn-ui
- **Routing**: React Router DOM
- **State Management**: React Query (@tanstack/react-query)
- **Form Handling**: React Hook Form with Zod validation
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:8080`

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run build:dev` - Build for development
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

## Project Structure

```
src/
├── components/        # React components
│   ├── ui/           # shadcn-ui components
│   ├── Footer.tsx
│   ├── Navbar.tsx
│   └── VoiceRecorder.tsx
├── pages/            # Page components
│   ├── Dashboard.tsx
│   ├── Grievances.tsx
│   ├── Index.tsx
│   ├── NotFound.tsx
│   └── Schemes.tsx
├── hooks/            # Custom React hooks
├── lib/              # Utility functions
├── assets/           # Static assets
├── App.tsx           # Main App component
├── main.tsx          # Entry point
└── index.css         # Global styles
```

## Features

- Dashboard for village-level data
- Government schemes information
- Grievance submission and tracking
- Voice recording capabilities
- Responsive design
- Accessibility features

## Environment Variables

Create a `.env` file in the frontend directory if needed for API endpoints:

```env
VITE_API_URL=http://localhost:5000/api
```

## Building for Production

```bash
npm run build
```

The build output will be in the `dist` directory.

## Deployment

This application can be deployed to:
- Vercel
- Netlify
- GitHub Pages
- Any static hosting service

Make sure to set the correct environment variables for your production API endpoint.
