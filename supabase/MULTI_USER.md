# Multi-user portfolios

Every approved account has a portfolio at `/username` and a dashboard at `/username/dashboard`.
`/` redirects to the portfolio named by `NEXT_PUBLIC_ROOT_USERNAME`.

## Go live
1. `migrations/003_multi_user.sql`: safe to run while the old site is still live. Run once.
2. Merge the `multi-user` branch into `main` so the new code deploys.
3. Right away, run `migrations/004_after_deploy.sql`.
4. In Vercel, set `NEXT_PUBLIC_APP_URL` to the site's address.
5. In Supabase, under Authentication, allow new sign-ups and set the Site URL to the site's address.

`migrations/000_baseline.sql` recreates the earlier schema on an empty database.
