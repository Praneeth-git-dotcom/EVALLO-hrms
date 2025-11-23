# Evallo HRMS

A simple HRMS (frontend + backend) project.

This repo contains:
- `frontend/` — React app
- `backend/` — Node/Express backend
- `docker-compose.yml` — optional Docker setup (Postgres + backend + frontend)
- `README.md` — this file

---

## Quick start (local development)

These steps assume you have Git, Node (>=16), npm/yarn, and Docker (optional) installed.

### Option A — using Docker (fast, recommended)
This will start Postgres, backend, and frontend using `docker-compose`.

```bash
# from repo root
docker compose up --build
cd backend

# install deps
npm install

# copy .env.example to .env and edit if needed
# .env should include DB connection info, e.g.:
# DATABASE_URL=postgres://evallo:evallo_pass@localhost:5432/evallo
# PORT=5000
# JWT_SECRET=your_jwt_secret

# run migrations (Sequelize CLI example)
npm run migrate

# seed sample data
npm run seed

# start dev server
npm run dev
# or production
npm start'

cd frontend
npm install
# edit any envs e.g. VITE_API_BASE=http://localhost:5000
npm run dev

