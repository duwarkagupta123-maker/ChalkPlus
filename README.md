# CUIET Chalkpad Pro (ChalkPlus) 🎓⚡

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-brightgreen)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18-blue)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-purple)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3-cyan)](https://tailwindcss.com/)

A modern, mobile-first academic intelligence portal inspired by **Chitkara University Institute of Engineering & Technology (CUIET)** ([cuiet.codebrigade.in](https://cuiet.codebrigade.in/)). Built with React, Vite, Tailwind CSS, Express, and high-performance Chalkpad sync engines.

---

## 📁 Repository Structure

```text
ChalkPlus/
├── .github/
│   └── workflows/
│       └── ci.yml              # GitHub Actions CI workflow (Node 18 & 20 build verification)
├── public/
│   └── manifest.json           # Web App Manifest for PWA installation
├── server_data/
│   └── student_directory.json  # Directory cache & mock records for evaluation
├── src/
│   ├── components/             # Reusable UI widgets, navigation bars, modals & layout
│   ├── context/                # React State Context providers (Auth, Attendance, Profile)
│   ├── data/                   # Static data templates, default schemes & mock models
│   ├── pages/                  # Route views (Dashboard, Attendance, Calculator, Results, Sync, Profile)
│   ├── utils/                  # Calculation logic, Chalkpad scrapers, formatters & helpers
│   ├── App.jsx                 # Primary routing & application shell
│   ├── index.css               # Tailwind & custom typography / glassmorphism styles
│   └── main.jsx                # React DOM entrypoint
├── .env.example                # Template for environment variables
├── .gitignore                  # Production git ignore specification
├── index.html                  # HTML entrypoint with viewport & PWA meta tags
├── LICENSE                     # MIT Open Source License
├── package.json                # Project dependencies and script declarations
├── postcss.config.js           # PostCSS configuration
├── server.js                   # Express API server, sync proxy, auth & scraper endpoints
├── tailwind.config.js          # Tailwind CSS theme configuration
└── vite.config.js              # Vite bundler configuration
```

---

## 🌟 Key Features

### 1. 🔐 Authentication & Session Security
- **Authentication Routes (`/login`, `/signup`)**:
  - Full backend user registration and sign-in with **bcrypt password hashing** and **JWT session tokens**.
  - Secure in-memory session handling with optional persistent student directory resolution.
  - One-Click **Demo Account Access** for instant evaluation.

### 2. 📱 Mobile-First PWA Architecture
- **Progressive Web App (PWA)**:
  - Configured with `manifest.json`, `theme-color: #b91c1c`, and portrait orientation.
  - Native **Mobile Bottom Navigation Bar** for smartphones and tablets (Home, Attendance, Calculator, Results, Profile).
  - Responsive desktop header navigation with active pills and status indicators.
  - **One-Click "Install App"** prompt banner for iOS (Add to Home Screen) and Android (Chrome Install).
  - Ready for native wrapping via **Capacitor** or **Cordova**.

### 3. 📄 Dedicated Routing & Intelligence Tools
Powered by `react-router-dom`:
- **`/` (Dashboard)**: Daily briefing, attendance health gauge, urgent shortage radar, and quick action cards.
- **`/profile` (Student Profile)**: Student ID card, academic standing, mentor/proctor contact, hostel room, and profile editor.
- **`/attendance` (Attendance Master)**: Master grid table, 1x/2x block lecture toggles, filters (Safe, Critical, Labs), and instant status tags.
- **`/calculator` (Bunk / Attend Simulator)**: Interactive "What-If" simulation sliders (Attend/Bunk), target sensitivity matrix, and recovery roadmaps.
- **`/results` (Results & CGPA Planner)**: Semester marksheets (Sem 1 to 5), ST-1, ST-2, Internal marks, and graduation CGPA target planner.
- **`/sync` (Chalkpad Live Sync)**: Real data scraper (1-click HTML table parser from `cuiet.codebrigade.in`, live session cookies, and JSON backup/restore).

### 4. 🔄 Real Data Synchronization Engine
- **1-Click HTML Parser**: Copy your real attendance table from `cuiet.codebrigade.in` and paste it into the sync view to extract live subjects, codes, delivered counts, and attended counts in seconds.
- **Live Session Cookie Verification**: Authenticate directly with `ci_session` and `PHPSESSID` to fetch live data from Chitkara's CodeIgniter backend.

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18.x or v20.x recommended)
- `npm` or `yarn`

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/duwarkagupta123-maker/ChalkPlus.git
   cd ChalkPlus
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   ```bash
   cp .env.example .env
   ```
   *(Optional: Adjust `PORT` or `JWT_SECRET` in `.env` if desired)*

---

## 💻 Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts Vite frontend dev server with Hot Module Replacement (`http://localhost:5173`) |
| `npm run build` | Compiles and bundles production frontend assets into `/dist` |
| `npm run preview` | Previews the compiled production build locally |
| `npm run server` | Starts the Express backend server on port 5001 (`http://localhost:5001`) |
| `npm start` | Builds the frontend and starts the unified production server |

---

## 📱 Mobile App Deployment Guide

### Option 1: PWA (Install Directly)
1. Open `http://localhost:5001` (or your deployed URL) on your mobile device.
2. Tap **Install App** in the banner, or select **Add to Home Screen** from the browser menu.

### Option 2: Wrap into Native Android/iOS with Capacitor
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
npx cap init "CUIET Pro" "in.codebrigade.cuietpro" --web-dir dist
npm run build
npx cap add android
npx cap open android
```

---

## ⚠️ Disclaimer

ChalkPlus is an independent, student-built project. It is not officially affiliated with, endorsed by, or connected to Chitkara University or the official Chalkpad ERP system.

---

## 🛡️ License

This project is licensed under the [MIT License](LICENSE).
