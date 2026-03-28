# PhishGuard — AI Phishing Email Analyzer

An AI-powered tool that analyzes emails for phishing threats and generates targeted security awareness training modules based on what it finds.

Built with React + Vite (frontend) and a Vercel serverless function (backend) powered by Claude AI.

---

## Deploy to Vercel (5 minutes)

### 1. Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/phishguard.git
git push -u origin main
```

### 2. Import to Vercel
1. Go to [vercel.com](https://vercel.com) and sign in with GitHub
2. Click **Add New → Project**
3. Import your `phishguard` repository
4. Vercel will auto-detect Vite — no build settings needed

### 3. Add your API key
1. In your Vercel project, go to **Settings → Environment Variables**
2. Add a new variable:
   - **Name:** `ANTHROPIC_API_KEY`
   - **Value:** your Anthropic API key (from console.anthropic.com)
3. Click **Save**

### 4. Redeploy
Go to **Deployments → Redeploy** to apply the environment variable.

Your app is live! 🎉

---

## Run locally

```bash
npm install
```

Create a `.env.local` file:
```
ANTHROPIC_API_KEY=your_key_here
```

```bash
npm run dev
```

The app runs at `http://localhost:5173`. The `/api/analyze` route is handled by Vercel's local dev server — run it with:
```bash
npx vercel dev
```

---

## Project structure

```
phishguard/
├── api/
│   └── analyze.js       # Vercel serverless function (proxies Anthropic API)
├── src/
│   ├── App.jsx          # Main React application
│   └── main.jsx         # Entry point
├── index.html
├── package.json
├── vite.config.js
└── vercel.json
```

---

## Features
- 0–100 threat score with color-coded verdict
- Per-indicator flags with severity levels (high / medium / low)
- Streaming verdict text
- Expandable security awareness training modules tailored to each email
- 3 built-in sample emails to demo instantly
