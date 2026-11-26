# Food Budget Tracker (Next.js + Turso SQLite + Vercel)

A fast, mobile-first monthly food budget tracker with hardcoded login, thumb-friendly numpad, 1-tap recent amounts, Framer Motion animations, and automatic 90-day data cleanup.

## Quick Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create a free Turso SQLite database:**
   - Sign up at https://turso.tech (or use `turso db create food-budget`).
   - Copy your database URL (`libsql://...`) and auth token.

3. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your values:
   ```bash
   cp .env.example .env.local
   ```

4. **Push the SQLite schema to Turso:**
   ```bash
   npm run db:push
   ```

5. **Run locally:**
   ```bash
   npm run dev
   ```

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. Import the repo in Vercel.
3. Add all 5 environment variables from `.env.example` in **Vercel Project Settings -> Environment Variables**.
4. Deploy. Open on your phone and tap **Add to Home Screen** for a full-screen app experience.
