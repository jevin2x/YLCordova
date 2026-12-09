# YLCordova

CORDOVA YoungLife Volunteer Leaders & Campaigners app.

## Structure
- `Backend/` - Express + Drizzle + Neon Postgres API
- `Frontend/` - React + Vite app

## Setup
1. Copy `Backend/.env.example` to `Backend/.env` and set `DATABASE_URL`.
2. Copy `Frontend/.env.example` to `Frontend/.env.local`.

## Run
Backend:
```bash
cd Backend
npm install
npm run db:migrate
npm run dev
```

Frontend:
```bash
cd Frontend
npm install
npm run dev
```
