# Design — Daily Planner

## Architecture

```
┌─────────────┐     ┌─────────────┐
│   Next.js   │────▶│  Express    │────▶ PostgreSQL
│   (Web)     │     │  (API)      │────▶ Google Calendar API
└─────────────┘     └─────────────┘
       │                   │
       └───────┬───────────┘
               ▼
        ┌─────────────┐
        │   Shared     │
        │  (types,     │
        │  validation) │
        └─────────────┘
```

## Database Schema

### User
| Field | Type | Notes |
|-------|------|-------|
| id | UUID | Primary key |
| email | String | Unique |
| passwordHash | String | bcrypt hashed |
| googleTokens | JSON | Nullable, OAuth tokens |
| createdAt | DateTime | Auto |
| updatedAt | DateTime | Auto |

### Task
| Field | Type | Notes |
|-------|------|-------|
| id | UUID | Primary key |
| title | String | Required |
| date | DateTime | Day the task belongs to |
| time | String? | HH:mm format, null = inbox |
| duration | Int? | Minutes (15-480) |
| isImportant | Boolean | Default false |
| isCompleted | Boolean | Default false |
| dueDate | DateTime? | Optional deadline |
| calendarEventId | String? | Google Calendar event ID |
| userId | UUID | Foreign key → User |

### Habitual
| Field | Type | Notes |
|-------|------|-------|
| id | UUID | Primary key |
| title | String | Required |
| duration | Int | Minutes |
| daysOfWeek | Int[] | 0=Sun, 1=Mon, ..., 6=Sat |
| userId | UUID | Foreign key → User |

## API Design

### Auth
```
POST   /api/auth/register     { email, password }
POST   /api/auth/login        { email, password } → { accessToken, refreshToken }
POST   /api/auth/refresh      { refreshToken } → { accessToken }
GET    /api/auth/google        → redirect to Google OAuth
GET    /api/auth/google/callback → store tokens, redirect to app
```

### Tasks
```
GET    /api/tasks?date=YYYY-MM-DD    → Task[]
POST   /api/tasks                     { title, time?, duration?, isImportant?, dueDate? }
PATCH  /api/tasks/:id                 { title?, time?, duration?, isImportant?, isCompleted? }
DELETE /api/tasks/:id
```

### Habituals
```
GET    /api/habituals          → Habitual[]
POST   /api/habituals          { title, duration, daysOfWeek }
PATCH  /api/habituals/:id      { title?, duration?, daysOfWeek? }
DELETE /api/habituals/:id
```

### Calendar
```
POST   /api/calendar/sync/:taskId    → sync task to Google Calendar
DELETE /api/calendar/sync/:taskId    → remove from Google Calendar
```

## Frontend Layout

```
┌──────────────────────────────────────────────────────┐
│              ← Today (Apr 5, 2026) →                 │
├───────────────────┬──────────────────────────────────┤
│ ★ Important       │  09:00 ┃                         │
│ ┌───────────────┐ │  10:00 ┃ ┌─────────────────────┐│
│ │ ☐ Task ★      │ │  11:00 ┃ │ ☑ Task (60min)     ││
│ └───────────────┘ │  12:00 ┃ └─────────────────────┘│
│                   │  13:00 ┃                         │
├───────────────────┤  14:00 ┃                         │
│ Inbox             │  15:00 ┃                         │
│ ┌───────────────┐ │  16:00 ┃                         │
│ │ ☐ Task        │ │  17:00 ┃                         │
│ │ ☐ Task        │ │        ┃                         │
│ └───────────────┘ │        ┃                         │
│ [+ Add task]      │        ┃                         │
└───────────────────┴──────────────────────────────────┘
```

## Component Tree

```
App
├── LoginPage / RegisterPage
├── PlannerPage
│   ├── DayNavigation        ← Today →
│   ├── LeftPanel
│   │   ├── ImportantPanel
│   │   │   └── TaskCard[]
│   │   └── InboxPanel
│   │       ├── TaskCard[]
│   │       └── TaskInput
│   └── TimelinePanel
│       └── TimeSlot[]
│           └── TaskCard?
└── SettingsPage
    └── HabitualManager
        └── HabitualForm
```

## State Management (Zustand)

### AuthStore
- user, accessToken, refreshToken
- login(), register(), logout(), refresh()

### TaskStore
- tasks (for current day), selectedDate
- fetchTasks(), createTask(), updateTask(), deleteTask()
- navigateDay(direction)

### HabitualStore
- habituals
- fetchHabituals(), createHabitual(), updateHabitual(), deleteHabitual()

## Daily Rollover Flow

```
Midnight cron job (per user):
  1. Find all tasks for today where isCompleted = false
  2. For each incomplete task:
     - if isImportant: set time = null, move date to tomorrow
     - else if has time: set time = null, move date to tomorrow
     - else (inbox): move date to tomorrow
  3. Get habituals matching tomorrow's day-of-week
  4. Create inbox tasks for each matching habitual
```

## Security
- Passwords hashed with bcrypt (12 rounds)
- JWT access tokens (15min expiry)
- JWT refresh tokens (7d expiry)
- All task/habitual routes require auth middleware
- Users can only access their own data (userId filter on all queries)
- Google OAuth tokens stored encrypted in DB
