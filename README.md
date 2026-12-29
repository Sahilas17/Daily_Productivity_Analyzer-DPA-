# ⬡ Daily Productivity Analyzer

A powerful, beautiful productivity tracking app with AI-powered insights via Gemini API.

## Features

- ✅ **Punch In / Punch Out** — Track work sessions with precise timestamps
- ✅ **Daily Task Logger** — Log activities by category (Work, Learning, Health, Personal, Creative, Admin)
- ✅ **Productivity Score** — Auto-calculated daily score based on tasks, time & diversity
- ✅ **Periodic Check-ins** — Browser reminders to log what you've done at a custom interval from 15 minutes to 24 hours
- ✅ **AI Check-in Follow-up** — Review the latest activities and receive a specific next-action suggestion
- ✅ **Daily / Weekly / Monthly Reports** — Review scores, work hours, task volume, category patterns, and AI recommendations
- ✅ **AI Insights** — Powered by Gemini: daily analysis, recommendations, monthly review
- ✅ **Monthly Heatmap** — Visual calendar showing your productivity every day
- ✅ **Category Breakdown** — See where you spend your time monthly
- ✅ **Productivity Streak** — Consecutive productive days counter
- ✅ **Export Data** — Download all your data as JSON
- ✅ **Local-first Data** — Activities and reports are stored in your browser

## Quick Start

### Option 1: Open Locally
Just open `index.html` in your browser. No server needed!

### Option 2: Deploy on GitHub Pages (Free)

1. Create a new GitHub repository
2. Push this code:
```bash
cd daily-productivity-analyzer
git init
git add .
git commit -m "Initial commit: Daily Productivity Analyzer"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/daily-productivity-analyzer.git
git push -u origin main
```
3. Go to your repo → **Settings** → **Pages** → Source: `GitHub Actions`
4. The workflow auto-deploys. Your app will be live at:
   `https://YOUR_USERNAME.github.io/daily-productivity-analyzer`

### Option 3: Deploy on Netlify (Free)
1. Go to [netlify.com](https://netlify.com)
2. Drag & drop the project folder
3. Done! Live in seconds.

### Option 4: Deploy on Vercel (Free)
```bash
npm i -g vercel
cd daily-productivity-analyzer
vercel
```

## Gemini API Setup

1. Visit [aistudio.google.com/apikey](https://aistudio.google.com/apikey)
2. Create a free API key
3. In the app → **Settings** → paste your key → Save
4. AI features will now work:
   - Daily insights (Dashboard → ↻ Refresh)
   - Recommendations (Dashboard → ✦ Get Recommendations)
   - Monthly analysis (Monthly → Get AI Analysis)
   - Periodic check-in analysis

## Check-ins and Reports

- Enable browser notifications in **Settings**, then choose a custom interval in hours.
- The app opens a check-in prompt at each interval and asks what you accomplished.
- Submitted activities are saved as tasks, and Gemini provides an acknowledgment, pattern, and next-action suggestion.
- Open **Reports** to generate daily, rolling 7-day weekly, or current-month summaries.

Browser notifications are available while the app page is open. Reliable notifications while the browser is completely closed require a service worker plus a backend push service.

## Closed-browser push notifications on Vercel

The repository includes Vercel serverless APIs and a service worker. Vercel Hobby only supports daily cron jobs, so use an external scheduler to preserve custom reminder intervals without upgrading.

1. Install the Vercel CLI and deploy:
   ```bash
   npm install
   npx vercel
   ```
2. Add a Vercel KV/Redis store to the project.
3. Add these environment variables in Vercel:
   - `VAPID_PUBLIC_KEY`
   - `VAPID_PRIVATE_KEY`
   - `VAPID_SUBJECT` — for example `mailto:you@example.com`
   - `CRON_SECRET` — a long random secret; the external scheduler must send it as a Bearer token
   - `APP_URL` — the app URL opened when a notification is clicked
   - `APP_ORIGIN` — the app origin allowed to call the API, for example `https://sahilas17.github.io`
4. Generate VAPID keys:
   ```bash
   npx web-push generate-vapid-keys
   ```
5. In the app's **Settings**, enter the Vercel deployment URL and save it.
6. Click **Enable Notifications**, then **Send Test Notification**.
7. In [cron-job.org](https://console.cron-job.org/), create a job:
   - URL: `https://your-project.vercel.app/api/checkins`
   - Schedule: every minute
   - Request method: `GET`
   - Add request header: `Authorization` with value `Bearer YOUR_CRON_SECRET`
   - Enable the job
8. Use the job's **Run now** action and confirm its response is HTTP `200` with JSON such as `{"ok":true,"sent":0,"removed":0}`.

The push API URL must be the Vercel deployment domain, for example `https://your-project.vercel.app`. If the app itself is deployed to Vercel, leave the API URL blank.

The external scheduler checks due subscriptions once per minute; each device receives a push only when its saved interval has elapsed. Keep `CRON_SECRET` private and enter the exact same value in the scheduler's Authorization header. The backend stores subscriptions and their intervals in Vercel KV/Redis.

The key is held in memory only for the current page session and is cleared on reload. A static browser app cannot keep a Gemini key secret from browser scripts; a backend/proxy is required for true server-side secret protection.

## Where is Data Stored?

All data is stored in your **browser's localStorage** under keys prefixed with `dpa_`. This means:
- ✅ Completely private — only on your device
- ✅ No account needed
- ✅ Works offline
- ⚠️ Clearing browser data will erase it → use Export to back up

## Data Keys
| Key | Contents |
|-----|----------|
| `dpa_tasks_YYYY-MM-DD` | Tasks for each day |
| `dpa_sessions_YYYY-MM-DD` | Punch in/out sessions |
| `dpa_day_YYYY-MM-DD` | Daily score summary |
| `dpa_profile` | Your name, role, goal hours |
| `dpa_notifEnabled` | Notification preference |

## Tech Stack
- Pure HTML + CSS + JavaScript (no framework, no build step)
- Gemini 2.5 Flash API for AI features
- localStorage for data persistence
- Browser Notifications API for configurable check-in reminders
