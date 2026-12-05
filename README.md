# SkillBridge — AI-Assisted Student Skill Gap Analysis and Placement Preparation Platform

SkillBridge is a full-stack web application designed to help college students evaluate their technical readiness for target software engineering placement roles, identify topic-level skill gaps, follow a personalized learning roadmap, practice weak topics with AI assistance, and track longitudinal progress.

---

## Problem Statement

Many students preparing for technical placements lack clear visibility into how their current skill proficiency compares against specific job role expectations. Without structured diagnostics or prioritized study plans, preparation often becomes unfocused and difficult to measure over time.

## Objectives

- Provide role-specific technical assessments with automated backend scoring and topic-level feedback.
- Compare student assessment performance against transparent, rule-based role benchmarks.
- Generate prioritized, trackable learning roadmaps tailored to detected skill gaps.
- Offer AI-assisted practice quizzes and explanations without distorting official proficiency metrics.
- Track longitudinal improvement across official assessment attempts.

---

## Core Features

1. **Student Authentication & Profile:** JWT-based registration, login, protected routes, and target placement role selection (`Frontend Developer`, `Backend Developer`, `Full Stack Developer`).
2. **Assessment Engine & Question Bank:** Timed-metadata multiple-choice assessments across `DBMS`, `JavaScript`, `React`, and `DSA` with backend-only answer keys, topic-wise scoring, explanations, and attempt history.
3. **Role-Based Skill Gap Analysis:** Compares latest official assessment scores against role-specific target benchmarks (`Strong`, `Needs Improvement`, `Weak`, `Not Assessed`), generates plain-language explanations, and prioritizes gaps.
4. **Personalized Learning Roadmap:** Rule-based generation of ordered study tasks from detected skill gaps with task status tracking (`pending`, `in_progress`, `completed`) and completion percentage calculation.
5. **AI-Assisted Learning & Practice:** Backend-only Gemini API integration (`POST /api/ai/generate-quiz` and `POST /api/ai/explain-answer`) for targeted practice on weak topics, kept strictly separate from official scores.
6. **Progress Analytics:** Chronological score-over-time charts, latest vs. previous skill comparisons, and insufficient-history guards using official `AssessmentResult` records.

---

## Technology Stack

- **Frontend:** React, Vite, Tailwind CSS, React Router, Axios, Recharts, Lucide Icons
- **Backend:** Node.js, Express.js, MongoDB, Mongoose
- **Authentication:** JSON Web Tokens (`jsonwebtoken`), `bcryptjs`
- **AI Integration:** Google Gemini REST API (backend-only via `GEMINI_API_KEY`)

---

## Architecture Overview

SkillBridge uses a modular client–server architecture:

- **`client/` (React + Vite SPA):** Communicates with the backend via a centralized Axios client (`/api` Vite proxy in development). Auth state is managed in `AuthContext` and verified via `GET /api/auth/me`.
- **`server/` (Express + Mongoose REST API):** Separates concerns into `routes`, `controllers`, `services` (`skillGapService`, `roadmapService`, `aiService`, `progressService`), `middleware` (`authMiddleware`, `errorMiddleware`), and `models`.
- **Data Separation:** Official proficiency, skill gaps, roadmaps, and progress analytics derive exclusively from `AssessmentResult` documents stored in MongoDB. AI Practice quizzes are evaluated ephemerally and never modify official metrics.

---

## Project Folder Structure

```text
Capstone project/
├── .gitignore
├── README.md
├── client/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── index.css
│       ├── components/
│       ├── context/
│       ├── hooks/
│       ├── layouts/
│       ├── pages/
│       └── services/
└── server/
    ├── .env.example
    ├── package.json
    ├── server.js
    ├── config/
    ├── controllers/
    ├── middleware/
    ├── models/
    ├── routes/
    ├── seeds/
    ├── services/
    └── utils/
```

---

## Prerequisites

- **Node.js** (v18+ recommended; verified on v24.10.0)
- **npm**
- **MongoDB** (local MongoDB server or MongoDB Atlas connection URI)
- **Gemini API Key** (required only for live AI Practice generation/explanations)

---

## Local Installation & Environment Setup

### 1. Install Dependencies

```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### 2. Configure Environment Variables

Copy `server/.env.example` to `server/.env` and fill in your values:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/skillbridge
CLIENT_URL=http://localhost:5173
JWT_SECRET=replace_with_a_strong_random_secret_key
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
```

*(Optional)* Copy `client/.env.example` to `client/.env` if you need to override the default Vite `/api` proxy.

### 3. Seed Initial Question Bank & Role Benchmarks

Run from inside `server/`:

```bash
npm run seed
npm run seed:roles
```

---

## Running the Application

Open two terminals:

**Terminal 1 — Backend (`server/`):**
```bash
cd server
npm run dev
```
Runs at `http://localhost:5000`. Health check: `GET http://localhost:5000/api/health`.

**Terminal 2 — Frontend (`client/`):**
```bash
cd client
npm run dev
```
Runs at `http://localhost:5173`.

---

## API Endpoint Summary

| Group | Method & Path | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| Health | `GET /api/health` | Public | API & MongoDB connection status |
| Auth | `POST /api/auth/register` | Public | Register new student account |
| Auth | `POST /api/auth/login` | Public | Authenticate student & issue JWT |
| Auth | `GET /api/auth/me` | Bearer | Get authenticated student |
| Profile | `GET /api/profile`, `PUT /api/profile` | Bearer | View/update name & target role |
| Skills | `GET /api/skills` | Bearer | List available skills |
| Assessments | `GET /api/assessments`, `GET /api/assessments/:id` | Bearer | List assessments & fetch questions (no answer keys) |
| Assessments | `POST /api/assessments/:id/submit` | Bearer | Score submission on backend & save result |
| Results | `GET /api/results/me`, `GET /api/results/:id` | Bearer | Attempt history & detailed result report |
| Roles | `GET /api/roles`, `GET /api/roles/:id/skills` | Bearer | List roles & role skill benchmarks |
| Analysis | `GET /api/analysis/skill-gaps`, `GET /api/analysis/summary` | Bearer | Role-based skill gap breakdown |
| Progress | `GET /api/analysis/progress` | Bearer | Chronological trends & comparisons |
| Roadmap | `GET /api/roadmaps/me`, `POST /api/roadmaps/generate` | Bearer | Fetch or generate personalized roadmap |
| Roadmap | `PATCH /api/roadmaps/tasks/:id/status` | Bearer | Update task status & completion percentage |
| AI Practice | `GET /api/ai/suggestions` | Bearer | Weak-skill & topic suggestions |
| AI Practice | `POST /api/ai/generate-quiz`, `POST /api/ai/explain-answer` | Bearer | Gemini practice quiz & answer explanation |

---

## Testing Instructions

- **Frontend Production Build & Lint:**
  ```bash
  cd client
  npm run build
  npm run lint
  ```
- **Manual End-to-End Flow:** Register a student account at `http://localhost:5173/register`, select a target role in `/profile`, complete assessments in `/assessments`, review `/skill-analysis`, generate and track tasks in `/roadmap`, practice in `/ai-practice`, and verify longitudinal trends in `/progress`.

---

## Current Project Limitations

- **Assessment Timer:** Assessment `duration` is displayed as metadata; an active countdown auto-submit timer is not enforced.
- **Role & Skill Coverage:** Predefined benchmarks and seeded question banks cover 3 target roles (`Frontend Developer`, `Backend Developer`, `Full Stack Developer`) and 4 skills (`DBMS`, `JavaScript`, `React`, `DSA`).
- **Deployment:** Configured for local development; production cloud deployment has not yet been performed.
