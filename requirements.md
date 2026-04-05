# Requirements — Daily Planner

## 1. Task Management

### 1.1 Create Task
- **Required**: Title (string)
- **Optional**: Time (HH:mm), duration (15-480 min in 15min steps), important flag, due date

### 1.2 Task Sections
- **Inbox**: Tasks without assigned time. Default section for new tasks.
- **Important**: Tasks marked with star. Shown in dedicated panel.
- **Timeline**: Tasks with assigned time. Displayed in 9:00–17:00 time slots.

### 1.3 Task Lifecycle & Rollover Rules
At end of day (midnight rollover):
| State | Completed? | Action |
|-------|-----------|--------|
| Has time, not important | No | Move to next day inbox, clear time |
| Has time, not important | Yes | Archive (stays on original day) |
| Important, no time | No | Keep in important for next day |
| Important, with time | No | Clear time, keep as important for next day |
| Important | Yes | Archive (stays on original day) |
| Inbox (no time, not important) | No | Move to next day inbox |
| Any | Yes | Archive |

### 1.4 Due Date
- Optional field. When set, the task appears in the inbox on that date.
- If not completed by due date, follows normal rollover rules.

### 1.5 Task Completion
- Checkbox to mark as done. Completed tasks stay in their current position for the day.

## 2. Habituals (Recurring Tasks)

### 2.1 Configuration
- Located in Settings page
- Each habitual has: title, duration, days of week (e.g., Mon-Fri, or specific days)

### 2.2 Behavior
- Every day, habituals matching the current day-of-week are injected into inbox
- They appear as regular tasks (can be scheduled, completed, etc.)

## 3. Navigation
- Day view with left/right arrows to navigate between days
- "Today" label showing current date

## 4. Authentication
- Register with email + password
- Login with email + password
- JWT-based session (access + refresh tokens)

## 5. Google Calendar Integration
- OAuth2 flow to connect Google account
- When a task has time + duration, sync to Google Calendar
- Create/update/delete calendar events when task changes
- Store Google OAuth tokens per user

### Google Cloud Setup Instructions
1. Go to https://console.cloud.google.com/
2. Create a new project (e.g., "Daily Planner")
3. Enable "Google Calendar API" from APIs & Services → Library
4. Configure OAuth consent screen (External, add Calendar scope)
5. Create OAuth 2.0 credentials (Web application type)
6. Add authorized redirect URI: `http://localhost:3001/api/auth/google/callback`
7. Copy Client ID and Client Secret to `.env`

## 6. Duration Field
- Dropdown: 15, 30, 45, 60, 75, 90, 105, 120, ... up to 480 minutes (8 hours)
- Displayed on task card and used for timeline slot height

## 7. Cross-Platform
- Web: Next.js (primary, responsive for desktop and mobile browsers)
- Mobile: React Native with Expo (future phase, shared business logic)

## 8. Non-Functional
- Clean architecture: services layer for business logic, separate from routes
- Test coverage for all business logic
- TypeScript throughout
- Responsive design for mobile web
