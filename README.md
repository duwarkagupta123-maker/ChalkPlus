# CUIET Chalkpad Pro (ChalkPlus) 🎓⚡

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-brightgreen)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18-blue)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-purple)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3-cyan)](https://tailwindcss.com/)

A modern, mobile-first academic intelligence portal inspired by **Chitkara University Institute of Engineering & Technology (CUIET)**. Built with React, Vite, Tailwind CSS, Express, and high-performance Chalkpad sync engines.

---

## 💡 Why ChalkPlus?

This project isn't just an alternative dashboard—it's a comprehensive showcase of modern full-stack development. Exploring this codebase will help developers and recruiters understand:
*   **Modern React Architecture:** Clean component design, precise React Router DOM navigation, and Context API state management.
*   **Live Data Extraction:** Using Node.js and Puppeteer to securely parse session-authenticated HTML tables from legacy systems into clean JSON.
*   **Mobile-First PWA Design:** How to build installable web applications that feel truly native on iOS/Android, complete with manifest configs and bottom tab navigation.
*   **Full-Stack Security:** Implementation of secure in-memory sessions, bcrypt hashing, and JWT token validation.

---

## 📁 Repository Structure

```text
ChalkPlus/
├── .github/workflows/ci.yml    # CI/CD workflows for automated builds
├── public/manifest.json        # PWA manifest for native app installation
├── server_data/                # Directory cache and mock schemas
├── src/
│   ├── components/             # Reusable UI widgets, navbars, and modals
│   ├── context/                # React Context (Auth, Attendance, Profile)
│   ├── pages/                  # Route views (Dashboard, Calculator, Results, Sync)
│   ├── utils/                  # Calculation logic, scrapers, and data formatters
│   └── App.jsx                 # Primary routing and application shell
├── server.js                   # Express API, sync proxy, auth, and scraper endpoints
└── tailwind.config.js          # Custom theme and glassmorphism styling
```

---

## 🌟 Key Features

### 1. 🔐 Authentication & Session Security
- Full backend registration with **bcrypt hashing** and **JWT session tokens**.
- One-Click **Demo Account Access** for instant portfolio evaluation.

### 2. 📱 Mobile-First PWA Architecture
- Native **Mobile Bottom Navigation Bar** for smartphones and tablets.
- **One-Click "Install App"** prompt banner for iOS and Android.
- Ready for native wrapping via **Capacitor** or **Cordova**.

### 3. 📄 Dedicated Intelligence Tools
- **Dashboard (`/`)**: Daily briefing, attendance health gauge, and urgent shortage radar.
- **Calculator (`/calculator`)**: Interactive "What-If" simulation sliders for attendance targets.
- **Results Planner (`/results`)**: Semester marksheets and graduation CGPA target planner.

### 4. 🔄 Real Data Synchronization Engine
- **1-Click HTML Parser**: Instantly extract live subjects, delivered counts, and attended counts from raw portal HTML.
- **Live Session Sync**: Authenticate directly with portal cookies to fetch live data from the backend.

---

## 🚀 Getting Started

### Prerequisites
* Node.js (v18.x or v20.x recommended)
* npm or yarn

### Installation

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/duwarkagupta123-maker/ChalkPlus.git](https://github.com/duwarkagupta123-maker/ChalkPlus.git)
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

4. **Start the Development Servers:**
   ```bash
   # Start both frontend and backend concurrently
   npm start
   ```

---

## 📱 Mobile App Deployment Guide

### Option 1: PWA (Install Directly)
1. Open your deployed URL on your mobile device.
2. Tap **Install App** in the banner, or select **Add to Home Screen** from the browser menu.

### Option 2: Native Android/iOS via Capacitor
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
npx cap init "ChalkPlus" "in.chalkplus.app" --web-dir dist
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
