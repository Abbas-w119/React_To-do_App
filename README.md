# AuraHabit — Habit Tracker & Task Dashboard (with Social Sync)

AuraHabit is a premium, interactive **habit** and **task** dashboard built with **React + Vite**. It includes:

- Daily habit tracking with **streaks**
- A **30-day consistency matrix** per habit
- A task planner for one-off goals (todos)
- A **Social Sync Hub** to share habit progress with a friend via **P2P (PeerJS)**
- A built-in **Demo Friend Mode** to test the sync experience

---

## Demo / App Modules

### 1) Dashboard

Shows an at-a-glance summary:

- **Today’s habits completion** (radial progress)
- **Current streak**
- **Total habit check-ins ever**
- **Todo completion rate** and remaining tasks
- **This week activity** (last 7 days)

### 2) Habits

Create and manage your daily routines:

- Add / delete habits
- Toggle completion per day (today or any day in the last 30 days grid)
- Each habit has a **category** and optional **description**
- When you complete today and all other habits are already done, a small **confetti celebration** triggers

### 3) Tasks (Todos)

Plan and execute one-off goals:

- Add / delete tasks
- Toggle completion
- Filter by **All / Active / Completed**
- Priority badges (High / Medium / Low)
- Optional due date

### 4) Social Sync Hub

Sync habits with a friend:

- Generates your **share ID** (PeerJS id)
- Connect to a friend using their share ID
- Syncs habit data over a simple message protocol (`SYNC_HABITS`)

Also includes:

- **Demo Friend Mode**: simulates a virtual friend who periodically completes habits for testing.

---

## Tech Stack

- **React** (UI)
- **Vite** (development/build)
- **lucide-react** (icons)
- **peerjs** (P2P sync)
- **canvas-confetti** (celebration animation)

---

## Local Persistence (localStorage)

AuraHabit stores user data in your browser using `localStorage`.

### Keys used

- `aurahabit_habits`
  - Stores the habits array, including per-habit `history`.
- `aurahabit_todos`
  - Stores the todos array.

### Habit history format

Habit completion history is stored per day as:

- `history[dateStr] = true`
- where `dateStr` is formatted as `YYYY-MM-DD` (from `new Date().toISOString().split('T')[0]`).

---

## Social Sync Details (PeerJS)

The **Social Sync Hub** uses PeerJS for direct peer-to-peer connections.

### What gets synced

- Only habit payloads are synced (not todos):
  - `id`, `title`, `category`, `history`

### Message protocol

The app sends:

- `{ type: 'SYNC_HABITS', name: 'Your Friend', habits: [...] }`

### Practical notes

- Sync requires that PeerJS can establish a connection (network conditions/signaling availability).
- If connection fails, the UI shows an error state and allows retry.

---

## Demo Friend Mode

When enabled in the Social tab:

- The app disconnects any real friend connection
- It uses a simulated friend dataset
- Every ~15 seconds, the demo friend will mark one random uncompleted habit for today
- Demo chat bubbles appear to visualize the sync activity

---

## Getting Started

### Prerequisites

- Node.js (includes npm)

### Install

```bash
npm install
```

### Run in development mode

```bash
npm run dev
```

### Build for production

```bash
npm run build
```

### Lint

```bash
npm run lint
```

---

## Project Structure (high level)

- `src/App.jsx`
  - Main state management, localStorage persistence, streak calculation
  - Routes between Dashboard / Habits / Todos / Social
- `src/components/Dashboard.jsx`
  - Overview + statistics + weekly progress
- `src/components/Habits.jsx`
  - Habit CRUD + 30-day matrix + confetti logic
- `src/components/Todos.jsx`
  - Todo CRUD + filters + due dates
- `src/components/Social.jsx`
  - PeerJS connection UI + sync + demo mode

---

## Notes & Limitations

- This app is currently **client-side** only.
- Social sync behavior depends on P2P connectivity and PeerJS signaling availability.
- Todos are **not** synced—only habits are.

---

## License

Add your license information here (if applicable).
