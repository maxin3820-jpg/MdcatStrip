# MdcatStrip

A clean, modern MDCAT preparation platform for Pakistani students — built with Next.js 14, TypeScript, Tailwind CSS, and Supabase.

## Features (MVP)

- **Homepage** — hero, subject overview, feature highlights
- **Sign-up / Log-in** — Supabase email & password authentication
- **Student dashboard** — subject selection cards
- **MCQ practice** — per-subject quizzes with instant feedback, explanations, and a final score
- **5 subjects** — Biology, Chemistry, Physics, English, Logical Reasoning (5 questions each to start)

## Prerequisites

- [Node.js 18+](https://nodejs.org/) (LTS recommended)
- A free [Supabase](https://supabase.com) project

## Setup

### 1. Install Node.js

Download and install from https://nodejs.org/. After installation, open a new terminal and verify:

```bash
node --version   # should print v18.x or v20.x
npm --version
```

### 2. Install dependencies

```bash
cd "C:\Users\m\OneDrive\Desktop\MdcatStrip"
npm install
```

### 3. Configure Supabase

1. Go to https://supabase.com and create a free project.
2. Open **Project Settings → API**.
3. Copy **Project URL** and **anon public** key.
4. Open `.env.local` and replace the placeholder values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

> Email confirmation is enabled by default in Supabase. You can disable it in **Authentication → Providers → Email** for easier local testing.

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project structure

```
src/
├── app/
│   ├── page.tsx                  # Homepage
│   ├── login/page.tsx            # Login
│   ├── signup/page.tsx           # Sign-up
│   ├── dashboard/page.tsx        # Student dashboard
│   ├── practice/[subject]/page.tsx  # MCQ practice
│   └── auth/callback/route.ts   # Supabase OAuth callback
├── components/
│   ├── auth/auth-form.tsx        # Reusable login/signup form
│   ├── layout/navbar.tsx         # Top navigation
│   ├── practice/
│   │   ├── mcq-quiz.tsx          # Interactive quiz UI
│   │   └── subject-card.tsx      # Dashboard subject card
│   └── ui/                       # shadcn-style primitives
├── lib/
│   ├── mcq-data.ts               # All MCQ questions and subject metadata
│   ├── utils.ts                  # cn() helper
│   └── supabase/
│       ├── client.ts             # Browser Supabase client
│       └── server.ts             # Server-side Supabase client
└── middleware.ts                 # Session refresh middleware
```

## Adding more questions

Open `src/lib/mcq-data.ts` and add entries to any subject's array inside `mcqData`. Each question follows this shape:

```ts
{
  id: 6,
  question: "Your question here?",
  options: ["Option A", "Option B", "Option C", "Option D"],
  correctIndex: 1,          // 0-based index of the correct option
  explanation: "Why this answer is correct.",
}
```

## Deployment

The easiest option is [Vercel](https://vercel.com):

1. Push the project to GitHub.
2. Import the repo on Vercel.
3. Add the two `NEXT_PUBLIC_SUPABASE_*` environment variables in the Vercel dashboard.
4. Deploy.
