# PC Navigator: multi-user portfolio platform

A Next.js 15 + Supabase platform where every approved person gets their own portfolio at
`/username` (for example `https://www.pc-navigator.tech/emerson2222`) and edits it from
`/username/dashboard`. The superadmin approves new accounts from the dashboard (Users).

## Features
- Public pages per user: home, about, services, portfolio, gallery, activities, blog, contact, search
- Dashboard per user: content, page content (skills, statistics, FAQs, highlights, categories), messages, analytics, settings
- Superadmin: approve, suspend or remove users
- Data isolation through Supabase row level security (each user sees and edits only their own data)
- SEO: per-portfolio titles, descriptions, canonical links, social previews, sitemap, robots
- Speed: public pages are cached and refreshed at most once a minute, or at once after a dashboard save

## Setup
1. `npm install`
2. Create a Supabase project and run, in order, in the SQL editor:
   `supabase/migrations/000_baseline.sql`, `003_multi_user.sql`, `004_after_deploy.sql`
   (details in `supabase/MULTI_USER.md`).
3. Copy `.env.local.example` to `.env.local` and fill in the values:
   `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`,
   `NEXT_PUBLIC_APP_URL` (production: `https://www.pc-navigator.tech`) and `NEXT_PUBLIC_ROOT_USERNAME`.
4. `npm run dev`, then open http://localhost:3000 (it redirects to the root portfolio).

## Email
Confirmation and reset emails use the templates in `supabase/templates/`. Paste them into
Supabase, Authentication, Emails, and set your SMTP details there. Never put SMTP passwords or
keys in this repository.

## Deploy
Vercel builds from `main`. Set the same environment variables in Vercel. In Supabase, set the Site URL
to the production address and add `<address>/**` to the Redirect URLs.
