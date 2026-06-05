<p align="center">
  <img src="https://img.icons8.com/3d-fluency/94/orbit.png" alt="Habit Orbit Logo" width="80" />
</p>

<h1 align="center">🌌 Habit Orbit</h1>

<p align="center">
  <strong>A beautiful, full-stack life & productivity tracker that keeps your habits in orbit.</strong>
</p>

<p align="center">
  <a href="#-features"><img src="https://img.shields.io/badge/Features-8-8b5cf6?style=for-the-badge" alt="Features" /></a>
  <a href="#-tech-stack"><img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=white" alt="React" /></a>
  <a href="#-tech-stack"><img src="https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js" /></a>
  <a href="#-tech-stack"><img src="https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" /></a>
  <a href="#-tech-stack"><img src="https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" /></a>
  <a href="https://github.com/Jemin-45/Habit-Orbit/blob/main/LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge" alt="License" /></a>
</p>

<p align="center">
  <a href="#-quick-start">Quick Start</a> •
  <a href="#-features">Features</a> •
  <a href="#-tech-stack">Tech Stack</a> •
  <a href="#-architecture">Architecture</a> •
  <a href="#-api-reference">API Reference</a> •
  <a href="#-deployment">Deployment</a> •
  <a href="#-contributing">Contributing</a>
</p>

---

## 📸 Preview

<p align="center">
  <img src="docs/screenshots/dashboard.png" alt="Dashboard" width="90%" />
</p>

<details>
<summary><strong>📊 More Screenshots</strong></summary>

<br/>

| Analytics | Tasks |
|:---------:|:-----:|
| <img src="docs/screenshots/analytics.png" alt="Analytics Page" width="100%" /> | <img src="docs/screenshots/tasks.png" alt="Tasks Page" width="100%" /> |

</details>

---

## ✨ Features

<table>
  <tr>
    <td align="center" width="25%">
      <h3>📊 Smart Dashboard</h3>
      <p>Personalized greeting, real-time stats, streaks, productivity scores, and quick-add tasks — all at a glance.</p>
    </td>
    <td align="center" width="25%">
      <h3>✅ Task Management</h3>
      <p>Create, prioritize (Low / Medium / High), schedule with due dates, and toggle completion with a single click.</p>
    </td>
    <td align="center" width="25%">
      <h3>🏃 Activity Tracking</h3>
      <p>Log daily activities with custom icons and categories. Track how consistent you are over time.</p>
    </td>
    <td align="center" width="25%">
      <h3>📝 Notes</h3>
      <p>Capture thoughts, ideas, and reflections — your personal space for journaling and brainstorming.</p>
    </td>
  </tr>
  <tr>
    <td align="center" width="25%">
      <h3>📈 Rich Analytics</h3>
      <p>Weekly bar charts, monthly area trends, activity pie breakdowns, and a GitHub-style productivity heatmap.</p>
    </td>
    <td align="center" width="25%">
      <h3>📄 PDF Export</h3>
      <p>Export your analytics dashboard as a beautifully rendered PDF report with one click.</p>
    </td>
    <td align="center" width="25%">
      <h3>🔐 Auth & Profiles</h3>
      <p>Secure JWT authentication with bcrypt-hashed passwords. Manage your profile and preferences.</p>
    </td>
    <td align="center" width="25%">
      <h3>🌙 Dark Theme</h3>
      <p>Stunning glassmorphism UI with a deep-space dark theme, smooth Framer Motion animations, and violet accents.</p>
    </td>
  </tr>
</table>

---

## 🛠 Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| **React 19** | UI library with hooks & functional components |
| **Vite 8** | Lightning-fast build tool & dev server |
| **React Router 7** | Client-side routing with protected routes |
| **Tailwind CSS 3** | Utility-first styling with custom glassmorphism theme |
| **Framer Motion** | Smooth page transitions & micro-animations |
| **Recharts** | Interactive charts (Bar, Area, Pie, Heatmap) |
| **Lucide React** | Beautiful, consistent icon set |
| **react-hot-toast** | Elegant toast notifications |
| **jsPDF + html2canvas** | Client-side PDF report generation |
| **date-fns** | Lightweight date utility library |
| **react-calendar** | Calendar component for date picking |

### Backend
| Technology | Purpose |
|------------|---------|
| **Node.js + Express** | RESTful API server |
| **MongoDB + Mongoose** | NoSQL database with schema validation |
| **JWT (jsonwebtoken)** | Stateless authentication tokens |
| **bcryptjs** | Secure password hashing |
| **express-validator** | Request body validation middleware |
| **morgan** | HTTP request logging (dev mode) |
| **CORS** | Cross-origin resource sharing |
| **dotenv** | Environment variable management |

---

## 🏗 Architecture

```
habit-orbit/
├── 📂 public/                  # Static assets
├── 📂 src/                     # React frontend
│   ├── 📂 assets/              # Images, fonts, media
│   ├── 📂 components/
│   │   ├── 📂 common/          # Reusable UI (LoadingSpinner, Modal)
│   │   └── 📂 layout/          # App shell (Layout, Sidebar, Header)
│   ├── 📂 context/             # React Context providers
│   │   ├── AuthContext.jsx     # Authentication state
│   │   └── ThemeContext.jsx    # Theme management
│   ├── 📂 pages/
│   │   ├── 📂 auth/            # Login & Register pages
│   │   ├── Dashboard.jsx       # Main dashboard with stats
│   │   ├── Tasks.jsx           # Task CRUD & management
│   │   ├── Activities.jsx      # Activity tracking
│   │   ├── Notes.jsx           # Notes & journal
│   │   ├── Analytics.jsx       # Charts & PDF export
│   │   └── Profile.jsx         # User profile settings
│   ├── 📂 services/            # API client (Axios instance)
│   ├── 📂 utils/               # Helper functions
│   ├── App.jsx                 # Root component & routing
│   ├── App.css                 # App-level styles
│   ├── main.jsx                # Entry point
│   └── index.css               # Global styles & design tokens
├── 📂 server/                  # Express backend
│   ├── 📂 middleware/          # Auth middleware (JWT verification)
│   ├── 📂 models/              # Mongoose schemas
│   │   ├── User.js             # User model (name, email, password)
│   │   ├── Task.js             # Task model (title, priority, status, due)
│   │   ├── Activity.js         # Activity model (name, icon, days)
│   │   └── Note.js             # Note model (title, content, tags)
│   ├── 📂 routes/              # API route handlers
│   │   ├── auth.js             # POST /register, /login
│   │   ├── tasks.js            # CRUD + toggle completion
│   │   ├── activities.js       # CRUD + daily logging
│   │   ├── notes.js            # CRUD
│   │   ├── analytics.js        # Overview, weekly, monthly, heatmap
│   │   └── profile.js          # GET/PUT user profile
│   ├── index.js                # Server entry point
│   └── .env                    # Environment variables (not committed)
├── 📂 docs/                    # Documentation assets
│   └── 📂 screenshots/        # App screenshots for README
├── package.json                # Frontend dependencies & scripts
├── vite.config.js              # Vite configuration
├── tailwind.config.js          # Tailwind CSS configuration
├── postcss.config.js           # PostCSS configuration
├── eslint.config.js            # ESLint configuration
└── README.md                   # You are here!
```

---

## 🚀 Quick Start

### Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| **Node.js** | ≥ 18.x | [Download](https://nodejs.org/) |
| **npm** | ≥ 9.x | Included with Node.js |
| **MongoDB** | Atlas or local | [MongoDB Atlas (free tier)](https://www.mongodb.com/atlas) |

### 1. Clone the repository

```bash
git clone https://github.com/Jemin-45/Habit-Orbit.git
cd Habit-Orbit
```

### 2. Set up environment variables

Create a `.env` file inside the `server/` directory:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/habit-orbit?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_here
PORT=5000
NODE_ENV=development
```

> ⚠️ **Never commit your `.env` file.** It's already in `.gitignore`.

### 3. Install dependencies

```bash
# Frontend dependencies
npm install

# Backend dependencies
cd server
npm install
cd ..
```

### 4. Run the app

```bash
# Terminal 1 — Start the backend
cd server
npm run dev

# Terminal 2 — Start the frontend
npm run dev
```

| Service | URL |
|---------|-----|
| Frontend | `http://localhost:5173` |
| Backend API | `http://localhost:5000/api` |
| Health Check | `http://localhost:5000/api/health` |

---

## 📡 API Reference

All endpoints are prefixed with `/api`. Protected routes require `Authorization: Bearer <token>` header.

### 🔑 Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/auth/register` | Create a new account | ❌ |
| `POST` | `/auth/login` | Sign in & receive JWT | ❌ |

### ✅ Tasks

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/tasks` | List all tasks (filterable by `?status=pending`) | ✅ |
| `POST` | `/tasks` | Create a new task | ✅ |
| `PUT` | `/tasks/:id` | Update a task | ✅ |
| `PATCH` | `/tasks/:id/toggle` | Toggle task completion | ✅ |
| `DELETE` | `/tasks/:id` | Delete a task | ✅ |

### 🏃 Activities

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/activities` | List all activities | ✅ |
| `POST` | `/activities` | Create a new activity | ✅ |
| `PUT` | `/activities/:id` | Update an activity | ✅ |
| `DELETE` | `/activities/:id` | Delete an activity | ✅ |

### 📝 Notes

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/notes` | List all notes | ✅ |
| `POST` | `/notes` | Create a new note | ✅ |
| `PUT` | `/notes/:id` | Update a note | ✅ |
| `DELETE` | `/notes/:id` | Delete a note | ✅ |

### 📈 Analytics

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/analytics/overview` | Dashboard stats & streaks | ✅ |
| `GET` | `/analytics/weekly` | Weekly productivity data | ✅ |
| `GET` | `/analytics/monthly` | Monthly trend data | ✅ |
| `GET` | `/analytics/activities` | Activity breakdown data | ✅ |
| `GET` | `/analytics/heatmap` | 90-day productivity heatmap | ✅ |

### 👤 Profile

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/profile` | Get user profile | ✅ |
| `PUT` | `/profile` | Update user profile | ✅ |

---

## 🌐 Deployment

### Frontend → Vercel

1. Push the code to GitHub.
2. Create a new project on [Vercel](https://vercel.com/).
3. Connect the GitHub repo (`Jemin-45/Habit-Orbit`).
4. Configure:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `.` (default)
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Add environment variable:
   - `VITE_API_URL` = `https://your-backend.onrender.com/api`
6. Deploy! 🚀

### Backend → Render

1. Create a new **Web Service** on [Render](https://render.com/).
2. Connect the GitHub repo.
3. Configure:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `node index.js`
4. Add environment variables:

   | Variable | Value |
   |----------|-------|
   | `MONGODB_URI` | Your MongoDB Atlas connection string |
   | `JWT_SECRET` | A secure random string |
   | `NODE_ENV` | `production` |
   | `PORT` | `5000` |

5. Deploy! 🚀

> **💡 Tip:** The frontend's API URL should point to your Render backend URL. Update the Axios base URL or use an environment variable (`VITE_API_URL`).

---

## 📦 Scripts

| Script | Command | Description |
|--------|---------|-------------|
| `dev` | `npm run dev` | Start Vite dev server |
| `build` | `npm run build` | Build production bundle |
| `preview` | `npm run preview` | Preview production build locally |
| `lint` | `npm run lint` | Run ESLint |
| `start` | `npm start` | Start Express server (production) |
| `render:build` | `npm run render:build` | Full build for Render deployment |

---

## 🧰 Environment Variables

| Variable | Location | Required | Description |
|----------|----------|----------|-------------|
| `MONGODB_URI` | `server/.env` | ✅ | MongoDB Atlas connection string |
| `JWT_SECRET` | `server/.env` | ✅ | Secret key for signing JWT tokens |
| `PORT` | `server/.env` | ❌ | Server port (defaults to `5000`) |
| `NODE_ENV` | `server/.env` | ❌ | `development` or `production` |
| `VITE_API_URL` | `.env` (root) | ❌ | Backend API URL for production frontend |

---

## 🤝 Contributing

Contributions are welcome! Here's how:

1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feature/amazing-feature`
3. **Commit** your changes: `git commit -m 'Add amazing feature'`
4. **Push** to the branch: `git push origin feature/amazing-feature`
5. **Open** a Pull Request

### Development Guidelines

- Follow the existing code style and component patterns
- Use Tailwind CSS utility classes for styling
- Add proper error handling for API calls
- Test both frontend and backend before submitting PRs

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

<p>
  <a href="https://github.com/Jemin-45">
    <img src="https://img.shields.io/badge/GitHub-Jemin--45-181717?style=for-the-badge&logo=github" alt="GitHub" />
  </a>
</p>

---

<p align="center">
  <sub>Built with ❤️ and a lot of ☕ by <a href="https://github.com/Jemin-45">Jemin</a></sub>
</p>

<p align="center">
  <sub>If you found this useful, please consider giving it a ⭐</sub>
</p>
