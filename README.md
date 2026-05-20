# Concert Cost Tracker

Track what you spend on live music, rate how fun each show was, and see charts that highlight your best (and priciest) concerts.

## Before you start

1. Copy `.env.local.example` to `.env.local`.
2. In [Supabase](https://supabase.com/dashboard), open the **Concert** project.
3. Go to **Connect** or **Settings → API Keys**.
4. Copy **Project URL** into `NEXT_PUBLIC_SUPABASE_URL`.
5. Copy the **publishable** key (or **anon public** key) into `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Do not use secret or service role keys.

## Run locally

**Easiest (Windows):** Double-click `start-dev.bat` in the project folder. Keep that window open.

Or in a terminal:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

If the page will not load, make sure the terminal still says the server is running and try refreshing. If port 3000 was stuck, close old terminal windows and run `start-dev.bat` again.

After changing `.env.local`, stop the dev server (Ctrl+C) and run `npm run dev` again.

## Email sign-up (optional)

If sign-up asks you to confirm email, check your inbox or turn off **Confirm email** under Supabase → **Authentication** → **Providers** → **Email** for easier local testing.

## What you can do

- Sign up, log in, and log out
- Add concerts with costs and a 1–10 fun rating
- View **My Concerts** (only your data)
- See **Dashboard** stats and charts

Edit and delete are not included in this version.

## Deploy to Vercel (live site)

Your app is a standard Next.js project and works on [Vercel](https://vercel.com) with your existing Supabase project.

### 1. Push code to GitHub (recommended)

The repo remote is `https://github.com/wwmchenr/Concert-Cost.git`. Commit and push your project (do not commit `.env.local`).

### 2. Import on Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and sign in with GitHub.
2. Import **Concert-Cost**.
3. Leave **Framework Preset** as Next.js (detected automatically).
4. Under **Environment Variables**, add:

   | Name | Value |
   |------|--------|
   | `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase publishable / anon key |

   Use the same values as in `.env.local`.

5. Click **Deploy**. Vercel will build and give you a URL like `https://concert-cost-xxx.vercel.app`.

### 3. Configure Supabase Auth for production

In [Supabase Dashboard](https://supabase.com/dashboard) → your **Concert** project → **Authentication** → **URL Configuration**:

- **Site URL:** `https://YOUR-VERCEL-URL.vercel.app` (your real Vercel URL)
- **Redirect URLs:** add:
  - `https://YOUR-VERCEL-URL.vercel.app/**`
  - `http://localhost:3000/**` (keep for local dev)

Save. Without this step, login may fail on the live site.

### Alternative: deploy from your PC

Double-click **`deploy-vercel.bat`** (or run `npx vercel --prod` in the project folder). Log in when prompted and set the two environment variables when asked.

### After deploy

- Open your Vercel URL and sign up / log in.
- Each deploy from `main` on GitHub can auto-update the site if you enabled Git integration on Vercel.
