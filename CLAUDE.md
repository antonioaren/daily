# Daily Planner App

## Project Overview
A cross-platform daily planner for capturing, prioritizing, and scheduling tasks with Google Calendar sync.

## Tech Stack
- **Monorepo**: Turborepo + pnpm workspaces
- **Backend**: Node.js + Express + TypeScript + Prisma + PostgreSQL
- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **Auth**: JWT (bcrypt + jsonwebtoken)
- **Testing**: Vitest (backend), Jest + React Testing Library (frontend)

## Project Structure
```
packages/shared    — Shared types, Zod schemas, utilities
packages/database  — Prisma schema, client, migrations
apps/api           — Express REST API
apps/web           — Next.js web app
```

## Common Commands
```bash
pnpm install              # Install all dependencies
pnpm dev                  # Start all apps in dev mode
pnpm build                # Build all packages
pnpm test                 # Run all tests
pnpm db:generate          # Generate Prisma client
pnpm db:migrate           # Run database migrations
pnpm db:studio            # Open Prisma Studio
```

## Architecture Principles
- Business logic lives in `apps/api/src/services/` — never in routes or controllers
- Routes are thin: validate input → call service → return response
- Shared types and validation schemas in `packages/shared`
- Database access only through Prisma client in `packages/database`
- Frontend state managed with Zustand stores
- API calls through typed fetch wrapper in `apps/web/src/lib/api.ts`

## Docker
```bash
docker compose up -d              # Start DB + API + Web
docker compose up -d db           # Start only PostgreSQL
docker compose down               # Stop all
docker compose down -v            # Stop all and delete DB data
```

## Environment Variables
Copy `.env.example` to `.env` in `apps/api/` and fill in:
- `DATABASE_URL` — PostgreSQL connection string
- `JWT_SECRET` — Secret for JWT signing
- `JWT_REFRESH_SECRET` — Secret for refresh token signing
- `GOOGLE_CLIENT_ID` — Google OAuth client ID
- `GOOGLE_CLIENT_SECRET` — Google OAuth client secret
- `GOOGLE_REDIRECT_URI` — OAuth callback URL
