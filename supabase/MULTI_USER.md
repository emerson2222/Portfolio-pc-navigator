# Multi-user portfolios

Every approved account has a portfolio at `/username` and a dashboard at `/username/dashboard`.
`/` redirects to the portfolio named by `NEXT_PUBLIC_ROOT_USERNAME`.

## New database
Run in order: `migrations/000_baseline.sql`, `003_multi_user.sql`, `004_after_deploy.sql`.

## Existing live database (already done for production)
`003` was run while the old site was live, then `004` right after the new code deployed.

## Settings
1. In Vercel, set `NEXT_PUBLIC_APP_URL` to the site's address.
2. In Supabase, under Authentication, allow new sign-ups, turn on Confirm email, set the Site URL and add `<address>/**` to Redirect URLs.
3. Paste the templates from `supabase/templates/` into the Supabase email templates.
