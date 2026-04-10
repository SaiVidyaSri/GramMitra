# GramMitra Backend

Backend API for the GramMitra application.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

3. Update the `.env` file with your configuration

## Development

Run the development server:
```bash
npm run dev
```

## Production

Start the production server:
```bash
npm start
```

## API Endpoints

- `GET /` - Welcome message
- `GET /api/health` - Health check endpoint

## Technologies Used

- Node.js
- Express.js
- CORS
- dotenv
