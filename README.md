<h1 align="center">🌌 Habit Orbit</h1>

<p align="center">
  A full-stack habit & productivity tracker with a stunning dark UI.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=white" />
  <img src="https://img.shields.io/badge/Express-Node.js-339933?style=flat-square&logo=node.js&logoColor=white" />
  <img src="https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" />
</p>

<p align="center">
  <img src="docs/screenshots/dashboard.png" alt="Dashboard Preview" width="80%" />
</p>

---

## Features

- 📊 **Dashboard** — Stats, streaks, productivity score at a glance
- ✅ **Tasks** — Create, prioritize, schedule, and toggle completion
- 🏃 **Activities** — Log daily habits with custom icons
- 📝 **Notes** — Capture thoughts and reflections
- 📈 **Analytics** — Charts, heatmap, and PDF export
- 🔐 **Auth** — JWT login with bcrypt-hashed passwords
- 🌙 **Dark UI** — Glassmorphism design with smooth animations

---

## Tech Stack

| Frontend | Backend |
|----------|---------|
| React 19 + Vite | Node.js + Express |
| Tailwind CSS | MongoDB + Mongoose |
| Framer Motion | JWT + bcryptjs |
| Recharts | express-validator |

---

## Quick Start

```bash
# Clone
git clone https://github.com/Jemin-45/Habit-Orbit.git
cd Habit-Orbit

# Install
npm install
cd server && npm install && cd ..

# Configure — create server/.env
# MONGODB_URI=your_mongo_connection_string
# JWT_SECRET=your_secret_key
# PORT=5000

# Run
cd server && npm run dev   # Terminal 1 — backend
npm run dev                # Terminal 2 — frontend
```

Frontend → `http://localhost:5173` · Backend → `http://localhost:5000/api`

---

## Deploy

| Service | Platform | Config |
|---------|----------|--------|
| Frontend | **Vercel** | Framework: `Vite` · Output: `dist` |
| Backend | **Render** | Root: `server` · Start: `node index.js` |

Set `MONGODB_URI`, `JWT_SECRET`, and `NODE_ENV=production` as env vars on Render.

---

## License

MIT — [Jemin](https://github.com/Jemin-45)
