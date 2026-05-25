# SmartFace AI

**AI Powered Face Recognition Attendance Management System**

Premium full-stack attendance platform with real-time face recognition, futuristic UI, analytics dashboard, and deployment-ready architecture.

![Stack](https://img.shields.io/badge/React-Vite-61DAFB?style=flat-square)
![Stack](https://img.shields.io/badge/Node-Express-339933?style=flat-square)
![Stack](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square)

## Features

- JWT authentication (Admin & Teacher roles)
- Student management with profile cards
- Face registration via webcam (face-api.js)
- Real-time attendance with duplicate prevention
- Premium analytics dashboard with charts & AI insights
- PDF & Excel report exports
- Glassmorphism UI, particles, GSAP & Framer Motion animations

## Project Structure

```
Smart-face-attendece/
├── frontend/          # React + Vite + Tailwind
├── backend/           # Node.js + Express + MongoDB
└── README.md
```

## Quick Start (Local)

### 1. MongoDB Atlas

Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and copy your connection string.

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env with MONGO_URI, JWT_SECRET, FRONTEND_URL=http://localhost:5173
npm install
npm run dev
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env
# VITE_API_URL=http://localhost:5000/api
npm install
npm run dev
```

### 4. Admin login

Set in `backend/.env` (and Render environment):

```env
ADMIN_EMAIL=your-admin@email.com
ADMIN_PASSWORD=your-secure-password
ADMIN_NAME=Administrator
```

Restart the backend — the admin account is created automatically. Only registered admin/teacher users can sign in (no public registration).

### 5. Usage Flow

1. Add students (Students page)
2. Register faces (Face Register — capture 3–5 samples)
3. Start live attendance (Live Attendance page)
4. View dashboard & export reports

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description |
|----------|-------------|
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Secret for JWT signing |
| `PORT` | Server port (default 5000) |
| `FRONTEND_URL` | Frontend URL for CORS (e.g. https://your-app.vercel.app) |

### Frontend (`frontend/.env`)

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend API base URL (e.g. https://your-api.onrender.com/api) |

## Deployment

### Backend → Render

1. New **Web Service** → connect repo
2. Root Directory: `backend`
3. Build Command: `npm install`
4. Start Command: `npm start`
5. Environment variables: `MONGO_URI`, `JWT_SECRET`, `FRONTEND_URL`, `NODE_ENV=production`

### Frontend → Vercel

1. Import project, set Root Directory: `frontend`
2. Framework: Vite
3. Environment: `VITE_API_URL=https://your-render-app.onrender.com/api`
4. `vercel.json` SPA rewrites included

### CORS

Set `FRONTEND_URL` on Render to your exact Vercel URL (no trailing slash). The backend also allows `localhost:5173` for development.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login |
| GET | `/api/dashboard/stats` | Dashboard analytics |
| CRUD | `/api/students` | Student management |
| POST | `/api/students/:id/face` | Register face descriptors |
| POST | `/api/attendance` | Mark attendance |
| GET | `/api/reports/export/pdf` | Export PDF |
| GET | `/api/reports/export/excel` | Export Excel |

## Tech Stack

**Frontend:** React, Vite, Tailwind CSS v4, Framer Motion, GSAP, Recharts, face-api.js, Shadcn-style UI, Lucide icons

**Backend:** Express, MongoDB/Mongoose, JWT, bcrypt, Helmet, rate-limit, PDFKit, ExcelJS

## License

MIT — Built for demonstrations, presentations, and production deployment.
