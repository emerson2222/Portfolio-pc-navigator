-- Public search over approved portfolios (by username or display name). Applied live as "005_search_portfolios".
create or replace function public.search_portfolios(q text)
returns table (username text, display_name text, headline text, image text)
language sql stable security definer set search_path = public as $$
  select p.username,
         coalesce(max(s.value #>> '{}') filter (where s.key = 'hero_name'), max(s.value #>> '{}') filter (where s.key = 'site_name'), p.username),
         max(s.value #>> '{}') filter (where s.key = 'hero_title'),
         max(s.value #>> '{}') filter (where s.key = 'hero_image')
  from profiles p
  left join settings s on s.owner_id = p.id and s.key in ('hero_name', 'site_name', 'hero_title', 'hero_image')
  where p.status = 'approved'
  group by p.id, p.username, p.created_at
  having length(trim(q)) >= 2 and (
    p.username ilike '%' || replace(replace(trim(q), '%', ''), '_', '\_') || '%'
    or coalesce(max(s.value #>> '{}') filter (where s.key = 'hero_name'), '') ilike '%' || replace(replace(trim(q), '%', ''), '_', '\_') || '%'
    or coalesce(max(s.value #>> '{}') filter (where s.key = 'site_name'), '') ilike '%' || replace(replace(trim(q), '%', ''), '_', '\_') || '%'
  )
  order by (p.username ilike trim(q) || '%') desc, p.created_at
  limit 8
$$;
grant execute on function public.search_portfolios(text) to anon, authenticated;
