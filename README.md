# ARGUS — Inspection Platform

Professional property inspection with AI-powered analysis. Built for inspectors, cleaners, and property managers who need a fast, shareable, field-ready inspection tool.

---

## What it does

- Walk through a property room-by-room with a guided checklist
- Capture photos directly from your phone camera
- Submit for ARGUS AI analysis — gets a condition score, risk level, findings, and recommendations
- Share a link to the report with a superintendent or client — no account required to view

---

## Setup

### 1. Install

```bash
npm install
```

### 2. Environment variables

```bash
cp .env.local.example .env.local
```

Fill in your keys:

| Variable | Where to get it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Dashboard → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Dashboard → Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Dashboard → Project Settings → API |
| `ANTHROPIC_API_KEY` | console.anthropic.com |

### 3. Set up the database

In your **Supabase SQL Editor**, run:

```
supabase/migrations/001_init.sql
```

Then in **Supabase Dashboard → Storage**, create a private bucket named `inspection-photos`.

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Inspection flow

1. Sign in / create account
2. Dashboard → **Start New Inspection**
3. Choose a template (Move-Out, Quick Check, or Commercial)
4. Fill each section — tap condition ratings, take photos, add notes
5. Hit **Analyze with ARGUS** on the last section
6. View the AI report with score, risk level, findings, and recommendations
7. Hit **Copy Share Link** — send it to anyone, no login required to view

---

## Templates

| Template | Sections | Use case |
|---|---|---|
| Move-Out Inspection | 8 | Residential move-out — walls, floors, kitchen, baths, bedrooms, utility, final check |
| Quick Property Check | 4 | Rapid exterior + interior sweep |
| Commercial Unit Inspection | 4 | Commercial lease handover |

---

## Deployment

Deploy to Vercel:

```bash
npx vercel --prod
```

Set all environment variables in Vercel project settings. Update `NEXT_PUBLIC_APP_URL` to your production domain.
