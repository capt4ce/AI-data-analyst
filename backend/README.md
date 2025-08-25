# AI Data Analyzer Backend

This is the backend server for the AI Data Analyzer application. It provides REST API endpoints for AI-powered data analysis using Google's Gemini AI.

## Features

- RESTful API for AI data analysis
- Session management for AI conversations
- Support for CSV data processing
- Google Gemini AI integration
- CORS enabled for frontend communication

## Setup

1. Install dependencies:

```bash
pnpm install
```

2. Create environment file:

```bash
cp .env.example .env
```

3. Configure your environment variables in `.env`:

```env
AI_API_KEY=your_gemini_api_key_here
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

4. Start the development server:

```bash
pnpm dev
```

The server will start on `http://localhost:3001`

## API Endpoints

### Health Check

- `GET /health` - Check server status

### AI Operations

- `POST /api/ai/initialize` - Initialize AI session with CSV data
- `POST /api/ai/message` - Send message to AI
- `DELETE /api/ai/session/:sessionId` - Clear AI session
- `GET /api/ai/session/:sessionId/status` - Check session status

## Scripts

- `pnpm dev` - Start development server with hot reload
- `pnpm build` - Build for production
- `pnpm start` - Start production server
- `pnpm test` - Run tests

## Environment Variables

- `AI_API_KEY` - Your Google Gemini API key (required)
- `PORT` - Server port (default: 3001)
- `NODE_ENV` - Environment mode (development/production)
- `FRONTEND_URL` - Frontend URL for CORS (default: http://localhost:5173)
