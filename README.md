# CalorieTrack — Macro Dashboard

A full-stack calorie & macro tracking web app built with React 18 + Node.js/Express.

---

## What's Built

**Backend** (`/backend` — Node.js + Express, port 5000)
- In-memory daily log (no database)
- Food database with 10 items (per-100g nutritional values)
- All nutrient scaling done server-side (`value = base * grams / 100`)
- REST API with proper status codes and error handling

**Frontend** (`/frontend` — React 18 + Vite, port 5173)
- **Goal Toggle** — switch between Weight Loss / Maintenance / Muscle Gain targets
- **Calorie Budget Bar** — color-coded progress bar (green → blue → red as you approach/exceed goal)
- **Macro Meters** — protein, carbs, and fats progress bars with exceeded-state indicators
- **Log Food** — dropdown populated from the food DB + grams input with inline validation
- **AI Image Scan** — simulates a scan, auto-logs a random food with a randomized portion
- **History List** — table of logged items with per-row delete; totals update instantly
- **Warning Modal** — fires once when daily calorie budget is crossed

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/foods` | Returns full food database |
| GET | `/api/goals` | Returns 3 goal presets |
| GET | `/api/log` | Returns current log + totals |
| POST | `/api/log` | Logs a food entry `{ foodName, grams }` |
| POST | `/api/foods/scan` | Returns a random food with scaled nutrients |
| DELETE | `/api/log/:id` | Removes a log entry |

---

## Project Structure

```
quantassignment/
├── backend/
│   ├── server.js          # Express API
│   ├── foodDatabase.js    # 10 hardcoded food items
│   └── package.json
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── package.json
    └── src/
        ├── App.jsx         # Root state
        ├── App.css         # Full dark theme
        ├── api.js          # Centralized fetch functions
        └── components/
            ├── GoalToggle.jsx
            ├── LoggingPanel.jsx
            ├── CalorieBudgetBar.jsx
            ├── MacroMeters.jsx
            ├── WarningModal.jsx
            └── HistoryList.jsx
```

---

## How to Run

You need **two terminals open at the same time**.

**Terminal 1 — Backend**
```bash
cd backend
npm install
node server.js
```
> Server starts at `http://localhost:5000`

**Terminal 2 — Frontend**
```bash
cd frontend
npm install
npm run dev
```
> App opens at `http://localhost:5173`

---

## Tech Stack

- **Frontend:** React 18, Vite, plain CSS (no UI libraries)
- **Backend:** Node.js, Express, CORS
- **Data:** In-memory JS array (resets on server restart)
- **No TypeScript, no database, no external UI kit**


Improvements Section
**Role-Based Access Control**

Currently the app has a single implicit user with no concept of roles. Adding RBAC would let a Fitness Trainer log in and assign a day's diet plan (target macros + suggested meals) directly to a Client's dashboard, while Clients retain view/log-only access to their own data. Requires user auth + a DB to persist roles and trainer-client relationships.

**AI Chatbot**

The current chatbot is a placeholder icon. A full version would connect to an LLM API (e.g. via a backend /api/chat proxy) to answer free-form nutrition questions, suggest meals based on remaining macros, and explain dashboard behavior conversationally — replacing the current static FAQ/icon-only approach.

**Monthly Analytics**

The dashboard currently shows only the current day. A monthly view would aggregate daily totals into trends — average daily calories, macro consistency, days over/under budget — visualized as a calendar heatmap or line chart, helping users track adherence over time rather than a single snapshot.