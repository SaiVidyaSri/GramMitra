# Project Structure

```
flux-app-suite-main/
│
├── README.md                 # Main project documentation
├── SETUP.md                  # Detailed setup instructions
├── package.json              # Root package.json for running both apps
├── .gitignore               # Root gitignore
│
├── frontend/                 # React + Vite Frontend Application
│   ├── src/
│   │   ├── components/       # React components
│   │   │   ├── ui/          # shadcn-ui components
│   │   │   ├── Footer.tsx
│   │   │   ├── Navbar.tsx
│   │   │   └── VoiceRecorder.tsx
│   │   ├── pages/           # Page components
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Grievances.tsx
│   │   │   ├── Index.tsx
│   │   │   ├── NotFound.tsx
│   │   │   └── Schemes.tsx
│   │   ├── hooks/           # Custom React hooks
│   │   ├── lib/             # Utility functions
│   │   ├── assets/          # Static assets (images, etc.)
│   │   ├── App.tsx          # Main App component
│   │   ├── main.tsx         # Entry point
│   │   └── index.css        # Global styles
│   │
│   ├── public/              # Public static files
│   │   └── robots.txt
│   │
│   ├── index.html           # HTML template
│   ├── vite.config.ts       # Vite configuration
│   ├── tailwind.config.ts   # Tailwind CSS configuration
│   ├── tsconfig.json        # TypeScript configuration
│   ├── components.json      # shadcn-ui configuration
│   ├── package.json         # Frontend dependencies
│   ├── .gitignore          # Frontend gitignore
│   └── README.md           # Frontend documentation
│
└── backend/                 # Node.js + Express Backend API
    ├── src/
    │   ├── routes/          # API route definitions
    │   ├── controllers/     # Business logic controllers
    │   ├── models/          # Data models
    │   ├── middleware/      # Custom middleware functions
    │   └── server.js        # Server entry point
    │
    ├── package.json         # Backend dependencies
    ├── .env.example         # Environment variables template
    ├── .gitignore          # Backend gitignore
    └── README.md           # Backend documentation
```

## File Purposes

### Root Level

- **README.md**: Overview of the entire project
- **SETUP.md**: Step-by-step setup instructions
- **package.json**: Scripts to run both frontend and backend together
- **.gitignore**: Ignore node_modules and build files

### Frontend

- **src/components/**: Reusable React components
- **src/components/ui/**: UI components from shadcn-ui library
- **src/pages/**: Full page components (routes)
- **src/hooks/**: Custom React hooks for shared logic
- **src/lib/**: Utility functions and helpers
- **src/assets/**: Images, fonts, and other static assets
- **vite.config.ts**: Vite bundler configuration
- **tailwind.config.ts**: Tailwind CSS customization

### Backend

- **src/routes/**: Define API endpoints
- **src/controllers/**: Handle business logic for routes
- **src/models/**: Database models and schemas
- **src/middleware/**: Authentication, validation, etc.
- **src/server.js**: Express server setup and configuration
- **.env.example**: Template for environment variables

## Technologies

### Frontend Stack
- **React 18**: UI library
- **TypeScript**: Type-safe JavaScript
- **Vite**: Fast build tool and dev server
- **Tailwind CSS**: Utility-first CSS framework
- **shadcn/ui**: Beautiful, accessible components
- **React Router**: Client-side routing
- **React Query**: Data fetching and caching
- **React Hook Form**: Form handling
- **Zod**: Schema validation

### Backend Stack
- **Node.js**: JavaScript runtime
- **Express.js**: Web framework
- **ES Modules**: Modern JavaScript module system
- **dotenv**: Environment variable management
- **CORS**: Cross-origin resource sharing

## Getting Started

See [SETUP.md](./SETUP.md) for detailed instructions.

Quick start:
```bash
npm run install:all
npm run dev
```
