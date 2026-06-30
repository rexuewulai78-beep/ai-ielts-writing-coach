# EdgeOne Makers Deployment

This project targets EdgeOne Makers for the free MVP deployment.

## Build Settings

| Field | Value |
|---|---|
| Framework | Next.js |
| Root directory | Leave empty / repository root |
| Install command | `npm ci` |
| Build command | `npm run edgeone:build` |
| Output directory | Leave platform default |
| Node.js version | 20 or newer |

Do not configure `next export` or static output. The app needs runtime support for Server Actions, API routes, cookies, Supabase, and DeepSeek.

## Environment Variables

Configure these in EdgeOne Makers:

```txt
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
DEEPSEEK_API_KEY
```

Use `.env.example` as the template. Never paste secrets into git-tracked files.

## Post-Deploy Smoke Test

1. Open the EdgeOne generated URL.
2. Register or log in as a student.
3. Submit an essay.
4. Run AI correction from the essay detail page.
5. Open `/review` and submit one answer.
6. Ask the homepage tutor: `我最近常犯什么错误？`

If AI features fail, first check environment variables and Supabase migration `db/migration-v4-ai-study-mvp.sql`.
