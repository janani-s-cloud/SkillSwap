# SkillSwap - MERN Stack Web Application

SkillSwap is a platform where users can exchange skills and collaborate.

## Folder Structure
- `backend/`: Node.js + Express + MongoDB API.
- `frontend/`: React + Vite + Tailwind CSS application.

## Prerequisites
- Node.js installed
- MongoDB Atlas cluster connection string

## Setup Instructions

### Backend setup:
1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Open the `.env` file and replace the `MONGODB_URI` with your actual MongoDB Atlas connection string.
3. Install dependencies (if you haven't already):
   ```bash
   npm install
   ```
4. Start the server in dev mode:
   ```bash
   npm run dev
   ```
   *(Server will run on `http://localhost:5000`)*

### Frontend setup:
1. Open a **new terminal tab** and navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install dependencies (if you haven't already):
   ```bash
   npm install
   ```
3. Start the Vite dev server:
   ```bash
   npm run dev
   ```
   *(Vite will run usually on `http://localhost:5173`)*

## Deployment

**Vercel (Frontend)**
- Deploy the `frontend/` directory to Vercel. 
- Ensure you set the `VITE_API_URL` environment variable inside Vercel to equal your deployed Render backend URL (e.g. `https://your-skillswap-backend.onrender.com/api`).

**Render (Backend)**
- Deploy the `backend/` directory as a "Web Service" on Render.
- Add `MONGODB_URI`, `JWT_SECRET`, and `PORT` in the Environment Variables section.
- Build Command: `npm install`
- Start Command: `npm start`
