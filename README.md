# CalmLearn Pro - Premium AI-Powered SaaS Learning Platform

Welcome to the **CalmLearn Pro** codebase! This comprehensive guide explains the entire project structure, underlying architecture, and how each piece of the application works together. This document is designed to give you a complete understanding of the codebase for your overview and review.

---

## 🚀 Project Overview

**CalmLearn Pro** is a modern, high-tier educational platform engineered like a premium SaaS product. It leverages AI, 3D graphics, gamification, and deep analytics to deliver an unparalleled learning experience. 

### Core Features:
1. **Immersive UI/UX**: Utilizing a Glassmorphism design pattern with dynamic animations (`framer-motion`) and 3D scenes (`@react-three/fiber`).
2. **AI-Powered Mentorship & Interactivity**: Real-time AI chat for tutoring and dynamically generated quizzes (via OpenAI).
3. **Deep Analytics & Gamification**: Tracking user progress, generating heatmaps, and awarding badges and certificates.
4. **Robust Full-Stack Architecture**: Built on the MERN stack (MongoDB, Express, React, Node.js) with real-time Socket.io capabilities.

---

## 🏗️ Architecture & Project Structure

The project is structured as a monorepo containing two main directories: `frontend` and `backend`.

```text
d:\claude\project\
├── backend/          # Node.js / Express API Server
└── frontend/         # React / Vite Client Application
```

---

### 1. The Backend (`/backend`)
The backend is responsible for data persistence, authentication, AI integration, and real-time socket communications.

**Key Technologies:** Node.js, Express, MongoDB (Mongoose), JWT Auth, Socket.io, OpenAI API.

**Directory Structure (`backend/src/`):**
- `models/`: Mongoose schemas defining the database structure.
  - `User.js`: Handles user accounts, passwords, and progression metrics.
  - `Course.js` & `Progress.js`: Manages learning materials and user completion status.
  - `Quiz.js` & `QuizResult.js`: Stores quiz templates and historical scores.
  - `Badge.js` & `Community.js`: Drives the gamification and social features.
  - `ChatHistory.js`: Persists conversations with the AI Coach.
- `controllers/`: The business logic handling incoming API requests.
  - `auth.js` & `user.js`: Handles registration, login, JWT validation, and profile management.
  - `aiCoach.js` & `quizGenerator.js`: Interfaces with OpenAI to provide intelligent responses and generate bespoke course quizzes.
  - `community.js` & `courses.js`: Logic for fetching and interacting with platform content.
  - `credentials.js`: Manages the generation and validation of certificates/badges.
- `routes/`: Express routers mapping API endpoints to controller functions (e.g., `/api/auth`, `/api/quizzes`).
- `sockets/`: Handles real-time events via Socket.io, primarily used for live features like the AI chat or notifications.

---

### 2. The Frontend (`/frontend`)
The frontend is a single-page application (SPA) focused on delivering a buttery-smooth, interactive user experience.

**Key Technologies:** React 18, Vite, Tailwind CSS, Framer Motion, React-Three-Fiber, Chart.js.

**Directory Structure (`frontend/src/`):**
- `pages/`: The primary route views of the application.
  - `Landing.jsx`: The premium entryway featuring a 3D Hero Scene (`Hero3DScene`) and framer-motion animations.
  - `Dashboard.jsx`: The central user hub featuring quick stats, recent activity, and progression paths.
  - `Learning.jsx` & `Analytics.jsx`: Core application views for consuming content and viewing localized user data (heatmaps, streak counts).
  - `Quiz.jsx` & `MockInterview.jsx`: Interactive testing areas featuring scenario-based rendering.
  - `Login.jsx` & `Register.jsx`: Split-screen authentication flows.
  - `Community.jsx`, `Badges.jsx`, `Certificates.jsx`: Social and gamification hubs.
- `components/`: Reusable UI building blocks.
  - `Chatbot.jsx`: The floating AI Mentor utilizing WebSocket real-time communication.
  - `GlassCard.jsx` & `Card.jsx`: Standardized UI wrappers implementing the Glassmorphism aesthetic.
  - `Navbar.jsx` & `Sidebar.jsx`: Global navigation components.
  - `ProtectedRoute.jsx`: Authentication wrapper to secure private routes.
- `three/`: Contains advanced 3D logic and components (e.g., `Hero3DScene.jsx`) injected into the Landing Page for visual flair.
- `context/` & `store/`: State management handling global data like authentications status or theme preferences.
- `services/`: API configuration layers mapping Axios calls to the backend (e.g., fetching user data, logging in).

---

## ⚙️ How the Application Flows

1. **Authentication**: Users hit `Landing.jsx` → Route to `Login.jsx` → `auth.js` controller executes → JWT is stored in frontend via Context API.
2. **AI & Real-Time**: The `Chatbot.jsx` component connects to the backend `sockets/` upon authentication. The AI Coach responds by routing messages through `aiCoach.js` to the OpenAI API and echoing them back to the user instantly.
3. **Learning & Gamification**: As users complete `Quiz.jsx`, the results hit `quiz.js` and update `Progress.js`. Achieving milestones triggers `Badge.js` assignments, which dynamically render inside the user's `Dashboard.jsx` and `Badges.jsx`.

---

## 🛠️ Step-by-Step Setup & Execution

### Running the Environment Locally
If you encounter `EADDRINUSE: address already in use :::5000`, this means the Node server is trapped in the background. Stop all active Node processes or run the command `kill-port 5000` before restarting.

**1. Boot the Backend**
```bash
cd backend
npm install
npm start # Starts the Express server on http://localhost:5001
```

*Creates a connection to MongoDB. Ensure your `.env` contains valid `MONGO_URI` and `JWT_SECRET` variables.*

**2. Boot the Frontend**
```bash
cd frontend
npm install
npm run dev # Starts Vite server on http://localhost:3000
```

*The frontend is configured via `vite.config.js` to proxy `/api` requests directly to port 5001.*

--- 

Good luck with your review! The codebase is deeply modular, allowing you to trace any interaction logically from the UI Component → Page Context → Axios Service → Express Route → Controller Logic → Mongoose Model.
