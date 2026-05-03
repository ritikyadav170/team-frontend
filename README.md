# 🚀 Team Task Manager (MERN)

**Live Demo:** [https://team-frontend-mu.vercel.app/](https://team-frontend-mu.vercel.app/)

A powerful, full-stack task management application built with the MERN stack. Designed for teams to manage projects, track tasks, and collaborate efficiently with built-in role-based access control.

---

## 🛠️ Tech Stack

- **Frontend**: Next.js 15+, React 19, Tailwind CSS, Lucide React (Icons).
- **Backend**: Node.js, Express.js.
- **Database**: MongoDB Atlas (Cloud Database).
- **Authentication**: JWT (JSON Web Tokens) & Bcrypt.js.
- **Deployment**: Railway (Backend), Vercel (Frontend).

---

## 📋 Features

### 🔐 Authentication & Roles
- **Secure Registration & Login**: Users are authenticated using JWT stored in local storage/cookies.
- **Role-Based Access Control**:
  - **Admin**: Full control. Can create projects, assign tasks to any user, and manage the team.
  - **Member**: Focus on execution. Can view assigned tasks, update task status, and see project overviews.

### 📊 Project & Task Management
- **Dashboard**: Interactive overview of tasks completed, pending, and total projects.
- **Task Tracking**:
  - Statuses: `TODO`, `IN_PROGRESS`, `COMPLETED`.
  - Priority levels: `LOW`, `MEDIUM`, `HIGH`.
- **Team Collaboration**: Assign tasks to specific team members and set deadlines.

---

## 📂 Project Structure

```text
team-task-manager/
├── client/                 # Next.js Frontend
│   ├── src/
│   │   ├── components/     # UI Components (Navbar, TaskCard, etc.)
│   │   ├── pages/          # Application Pages (Dashboard, Tasks)
│   │   ├── services/       # API integration logic
│   │   └── constants.ts    # Global configuration
├── server/                 # Express Backend
│   ├── config/             # DB & Environment config
│   ├── models/             # Mongoose Schemas (User, Project, Task)
│   ├── routes/             # API Endpoints
│   ├── middleware/         # Auth & Role validation
│   └── server.js           # Entry point
└── railway.json            # Deployment config
```

---

## 🔌 API Endpoints

### Auth
- `POST /api/auth/register` - Create a new account.
- `POST /api/auth/login` - Authenticate and get token.

### Tasks
- `GET /api/tasks` - Get all tasks (filtered by user role).
- `POST /api/tasks` - Create a new task (Admin only).
- `PUT /api/tasks/:id` - Update task status/details.
- `DELETE /api/tasks/:id` - Remove a task (Admin only).

### Projects
- `GET /api/projects` - List all projects.
- `POST /api/projects` - Create a new project (Admin only).

---

## 🚀 Local Setup

### 1. Backend Setup
1. Navigate to `/server`.
2. Run `npm install`.
3. Create a `.env` file:
   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://ritikyadav:ritik@cluster0.ln5sf.mongodb.net/
   JWT_SECRET=supersecret123
   ```
4. Run `npm run dev`.

### 2. Frontend Setup
1. Navigate to `/client`.
2. Run `npm install`.
3. Create a `.env.local` file:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   ```
4. Run `npm run dev`.

---


Developed by [Ritik Yadav](https://github.com/ritikyadav170)
