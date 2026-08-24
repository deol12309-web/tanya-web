# 🚀 TANYA OMEGA — AI Platform & Studio

Welcome to **TANYA OMEGA**, an all-in-one AI platform supporting AI Chat, News aggregation, Earning modules, and AI Video generation.

This project is configured for **Team Collaboration**. Follow the guide below to set up your environment and contribute.

---

## 📁 Project Structure

```
tanya/
├── index.html          # Main Web Interface
├── style.css           # Custom UI Styling
├── app.js              # Core Application Logic
├── auth.js             # User Authentication Module
├── earning.js          # Earning Features Logic
├── video.js            # AI Video Generation Logic
├── start.bat           # One-click Launcher Script
└── backend/            # Node.js Server & APIs
    ├── server.js       # Express Server Entry Point
    ├── video-routes.js # Video Generation Routes
    ├── earning-routes.js# Earning System Routes
    ├── .env.example    # Environment Variables Template
    └── package.json    # Backend Dependencies
```

---

## 🛠️ Team Setup Guide (First Time Setup)

### 1. Prerequisites
- **Node.js** (v18 or higher) installed on your system
- **Git** installed on your system

### 2. Clone the Repository
```bash
git clone https://github.com/deol12309-web/<repository-name>.git
cd <repository-name>
```

### 3. Setup Backend Environment Variables
Go to the `backend` directory and create your local `.env` file using the example template:
```bash
cd backend
cp .env.example .env
```
*(On Windows PowerShell, use: `copy .env.example .env`)*

Open `backend/.env` and enter your actual API keys (OpenAI, Gemini, NewsAPI, Runway, etc.). **Never commit your `.env` file to Git.**

### 4. Install Dependencies
Inside the `backend` directory, run:
```bash
npm install
```

---

## 🏃 Running the Application

### Option A: Using `start.bat` (Windows)
Double-click `start.bat` in the root folder, or run in terminal:
```cmd
.\start.bat
```

### Option B: Running Manually
1. **Start Backend Server:**
   ```bash
   cd backend
   npm start
   ```
   *(Backend starts at `http://localhost:3001`)*

2. **Open Frontend:**
   Open `index.html` in your web browser or use VS Code Live Server.

---

## 🤝 Teamwork & Git Workflow Guidelines

To maintain clean code and avoid conflict when collaborating:

### 1. Main Branch Protection
- `main` branch is for production-ready, working code.
- Do not commit directly to `main` for major changes.

### 2. Working with Feature Branches
Always create a new branch for your task:
```bash
# Pull latest changes from main
git checkout main
git pull origin main

# Create and switch to your feature branch
git checkout -b feature/your-feature-name
```
*Examples:* `feature/chat-ui`, `feature/video-api-fix`, `bugfix/auth-token`

### 3. Commit Message Standards
Write clear, short commit messages describing your change:
- `git commit -m "feat: add user authentication handler"`
- `git commit -m "fix: resolve video generation timeout issue"`

### 4. Pushing and Pull Requests (PR)
Push your feature branch to GitHub and create a Pull Request:
```bash
git push -u origin feature/your-feature-name
```
Open a Pull Request on GitHub, ask team members for review, and merge once approved!

---

## 🛡️ Security Note
- `.env` files are ignored by `.gitignore` to prevent sensitive API keys from being leaked.
- If you add new environment variables, update `backend/.env.example` so all team members know what to configure.

---
**Maintained by**: [@deol12309-web](https://github.com/deol12309-web)
