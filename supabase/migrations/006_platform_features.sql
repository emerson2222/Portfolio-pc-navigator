-- More reserved usernames (they would clash with site paths or look official).
create or replace function public.is_valid_username(u text) returns boolean language sql immutable as $$
  select u is not null and u ~ '^[a-z0-9][a-z0-9_-]{2,29}$' and u not in (
    'about','activities','admin','api','auth','blog','brand','contact','dashboard','favicon','gallery',
    'login','logout','portfolio','privacy','public','robots','search','services','signup','sitemap',
    'static','terms','_next','www','mail','email','support','help','settings','profile','pricing','pending',
    'superadmin','root','null','undefined','pcnavigator','pc-navigator','platform','create','explore','home',
    'sitemap-xml','robots-txt','security','status','app','new')
$$;

-- Contact form: at most 3 messages per sender per portfolio per hour, 30 per portfolio per hour.
create or replace function public.limit_message_rate() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from messages where owner_id = new.owner_id and lower(email) = lower(new.email)
        and created_at > now() - interval '1 hour') >= 3
     or (select count(*) from messages where owner_id = new.owner_id
        and created_at > now() - interval '1 hour') >= 30 then
    raise exception 'Too many messages, please try again later' using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists limit_message_rate on public.messages;
create trigger limit_message_rate before insert on public.messages
  for each row execute function public.limit_message_rate();

-- Remember that the super admin was told about a signup (one email per account).
alter table public.profiles add column if not exists admin_notified_at timestamptz;

-- Public cards for the landing page.
create or replace function public.list_portfolio_cards(lim int default 24)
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
  order by p.created_at
  limit least(greatest(lim, 1), 60)
$$;
grant execute on function public.list_portfolio_cards(int) to anon, authenticated;
