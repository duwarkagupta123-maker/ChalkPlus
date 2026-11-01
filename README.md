# ChalkPlus 🚀

A modern, lightweight, and student-focused alternative dashboard for Chitkara University's Chalkpad. Designed to provide a seamless UI/UX for tracking attendance, viewing timetables, and managing college data without the traditional portal's clutter. 

## ✨ Features
* **Modern Dashboard:** A clean, highly responsive interface built with Tailwind CSS and React.
* **Automated Syncing:** Uses Puppeteer to securely scrape and sync live university data, announcements, and timetables.
* **Student Directory:** Fast, searchable, and sortable data tables for managing student records.
* **Secure Authentication:** Custom login flow powered by JWT, Bcrypt, and Zod for robust validation.

## 🛠️ Tech Stack
* **Frontend:** React (Vite), Tailwind CSS, Lucide React
* **Backend:** Node.js, Express.js
* **Automation:** Puppeteer
* **Security & Validation:** JSON Web Tokens (JWT), Bcrypt.js, Zod

## 🚀 Getting Started

### Prerequisites
* Node.js (v18 or higher)
* npm or yarn

### Installation
1. Clone the repository:
```bash
git clone [https://github.com/duwarkagupta123-maker/ChalkPlus.git](https://github.com/duwarkagupta123-maker/ChalkPlus.git)
```
2. Navigate to the project directory:
```bash
cd ChalkPlus
```
3. Install dependencies for both frontend and backend:
```bash
npm install
```
4. Set up your environment variables (create a `.env` file based on `.env.example` to include your JWT secret and database/scraping credentials).
5. Start the development server:
```bash
npm run dev
```

## ⚠️ Disclaimer
ChalkPlus is an independent, student-built project. It is not officially affiliated with, endorsed by, or connected to Chitkara University or the official Chalkpad ERP system.
