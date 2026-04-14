# Deployment Guide

## Prerequisites
- Node.js v18+
- MongoDB Instance (Local or Atlas)
- OpenAI API Key

## Backend Deployment
1. Navigate to `backend/`
2. Install dependencies: `npm install`
3. Configure `.env` based on `.env.example`
4. Start production server: `npm start` (or use PM2: `pm2 start server.js`)

## Frontend Deployment
1. Navigate to `frontend/`
2. Install dependencies: `npm install`
3. Build the project: `npm run build`
4. Serve the `dist/` folder via Nginx or static hosting (Vercel/Netlify)

## Clean Architecture Note
The project is structured into `src/` subdirectories. Ensure that the entry points (`server.js` and `App.jsx`) are correctly pointed at the production build.
