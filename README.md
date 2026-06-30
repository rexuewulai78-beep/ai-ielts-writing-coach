# AI IELTS Writing Coach

AI-first IELTS writing practice app: students submit Task 2 essays, get AI corrections, collect review cards, and practice with an AI tutor.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Required Environment Variables

Copy `.env.example` to `.env.local` for local development, and configure the same variables in EdgeOne Makers:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
DEEPSEEK_API_KEY=
```

Never expose `SUPABASE_SERVICE_ROLE_KEY` or `DEEPSEEK_API_KEY` to client-side code.

## Database

Run migrations in Supabase SQL Editor:

1. `db/migration-v2.sql`
2. `db/migration-v3-fix-rls.sql`
3. `db/migration-v4-ai-study-mvp.sql`

## Deploy on EdgeOne Makers

Use EdgeOne Makers as the primary free deployment target.

Recommended project settings:

| Setting | Value |
|---|---|
| Framework | Next.js |
| Install command | `npm ci` |
| Build command | `npm run edgeone:build` |
| Root directory | Leave empty / repository root |
| Start command | platform default |
| Output directory | platform default for Next.js |
| Node.js | 20+ |

Important:

- Do not enable static export. This app uses Server Actions, API routes, cookies, Supabase service-role calls, and DeepSeek API calls.
- Configure all four required environment variables in the EdgeOne dashboard before deploying.
- After deployment, test login, essay correction, AI chat, and `/review`.

## Verification

Before deployment:

```bash
npm run lint
npm run build
```
