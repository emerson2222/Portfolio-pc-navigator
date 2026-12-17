# Multi-user portfolios

Every approved account has a portfolio at `/username` and a dashboard at `/username/dashboard`.
`/` shows the portfolio named by `NEXT_PUBLIC_ROOT_USERNAME`.

## Go live (do these together)
1. Back up the database.
2. Run `migrations/003_multi_user.sql` once in the Supabase SQL Editor.
3. Merge the `multi-user` branch into `main` so the new code deploys.
4. In Vercel, set `NEXT_PUBLIC_APP_URL` to the site's address.
5. In Supabase, under Authentication, allow new sign-ups and set the Site URL to the site's address.

Between steps 2 and 3 the old code cannot save contact messages or settings.

`migrations/000_baseline.sql` recreates the earlier schema on an empty database.
