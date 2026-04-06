# Tasks — Daily Planner

## Phase 1: Project Setup
- [x] Initialize monorepo (Turborepo + pnpm)
- [x] Create CLAUDE.md, requirements.md, design.md, tasks.md
- [x] Setup shared package (types, Zod schemas, utils)
- [x] Setup database package (Prisma schema)
- [x] Setup API app skeleton
- [x] Setup web app skeleton

## Phase 2: Backend Core
- [x] Auth service (register, login, JWT)
- [x] Auth middleware + routes
- [x] Task service + routes (CRUD)
- [x] Daily rollover service
- [x] Habitual service + routes
- [x] Backend tests (20 passing)

## Phase 3: Frontend Core
- [x] Auth pages (login, register)
- [x] Main planner layout (3 panels)
- [x] TaskInput component
- [x] InboxPanel + ImportantPanel
- [x] TimelinePanel (9-17 slots)
- [x] TaskCard with interactions
- [x] DayNavigation
- [x] Settings page + HabitualManager

## Phase 4: Integration
- [x] Connect frontend to API (hooks + API client + Zustand stores)
- [x] Drag & drop (inbox → timeline via @dnd-kit)
- [x] Google Calendar integration (OAuth flow + sync service)
- [x] Frontend tests (TaskCard, TaskInput, DayNavigation)

## Phase 5: Finalize
- [x] git init + first commit

## Next Steps (Manual)
- [ ] Setup PostgreSQL database and configure DATABASE_URL in apps/api/.env
- [ ] Run `pnpm db:generate && pnpm db:migrate` to create tables
- [ ] Setup Google Cloud project for Calendar API (see requirements.md)
- [ ] Connect to remote git repository
