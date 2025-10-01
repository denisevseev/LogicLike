# LogicLike Voting App

Full-stack demo: ideas listing with IP-limited voting (max 10 ideas per IP).

## Stack
- Backend: Node.js, TypeScript, Fastify, postgres-js, Drizzle ORM (SQL), Zod
- DB: PostgreSQL (docker-compose)
- Frontend: React + Vite (TypeScript), Axios

## Quick Start

### 1) Start Postgres

```bash
cd /Users/denisevseev/bybit/LogicLike
docker compose up -d
```

### 2) Backend

```bash
cd /Users/denisevseev/bybit/LogicLike/backend
cp .env.example .env
npm i
npm run dev # in one terminal, after seeding
```

Seed database (creates tables and inserts sample ideas):

```bash
npm run seed
```

### 3) Frontend

```bash
cd /Users/denisevseev/bybit/LogicLike/frontend
cp .env.example .env
npm i
npm run dev
```

Vite dev server: http://localhost:5173
Backend API: http://localhost:3001

## API
- GET `/ideas` → list with { id, title, description, votes, canVote }
- POST `/ideas/:id/vote` → adds vote if under limit and not yet voted for this idea

## Notes
- IP detection respects `X-Forwarded-For` and falls back to connection IP.
- Limit: max 10 unique ideas per IP; duplicate votes for same idea return 409.
- CORS enabled for local development.
# LogicLike
