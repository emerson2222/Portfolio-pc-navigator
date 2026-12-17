-- Multi-user portfolios. Run once, together with deploying the matching code.
begin;

-- 1. Accounts -----------------------------------------------------------------
alter table public.profiles add column username text, add column status text not null default 'pending';
alter table public.profiles alter column role set default 'user';

update public.profiles set username = 'emerson2222', status = 'approved'
  where id = (select id from public.profiles where role = 'admin' order by created_at limit 1);
update public.profiles set username = 'user-' || substr(id::text, 1, 8) where username is null;

create function public.is_valid_username(u text) returns boolean language sql immutable as $$
  select u is not null and u ~ '^[a-z0-9][a-z0-9_-]{2,29}$' and u not in (
    'about','activities','admin','api','auth','blog','brand','contact','dashboard','favicon','gallery',
    'login','logout','portfolio','privacy','public','robots','search','services','signup','sitemap',
    'static','terms','_next')
$$;

alter table public.profiles
  alter column username set not null,
  add constraint profiles_username_key unique (username),
  add constraint profiles_username_valid check (public.is_valid_username(username)),
  add constraint profiles_status_valid check (status in ('pending','approved','rejected','suspended'));

create function public.is_approved(uid uuid default auth.uid()) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = uid and status = 'approved')
$$;

create function public.username_available(u text) returns boolean
language sql stable security definer set search_path = public as $$
  select is_valid_username(u) and not exists (select 1 from profiles where username = u)
$$;

-- Public lookup that exposes nothing but id and username of approved portfolios.
create function public.get_portfolio(u text) returns table (id uuid, username text)
language sql stable security definer set search_path = public as $$
  select p.id, p.username from profiles p where p.username = u and p.status = 'approved'
$$;
create function public.list_portfolios() returns table (id uuid, username text)
language sql stable security definer set search_path = public as $$
  select p.id, p.username from profiles p where p.status = 'approved' order by p.created_at
$$;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare u text := lower(nullif(trim(new.raw_user_meta_data->>'username'), ''));
begin
  if u is null then u := 'user-' || substr(new.id::text, 1, 8); end if;
  -- role and status are never taken from sign-up data
  insert into public.profiles (id, email, full_name, avatar_url, username, role, status)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url', u, 'user', 'pending')
  on conflict (id) do nothing;
  return new;
end $$;

-- Users may edit their own profile, but not who they are or whether they are admitted.
create function public.protect_profile_fields() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not is_admin() and
     (new.id, new.email, new.role, new.status, new.username)
       is distinct from (old.id, old.email, old.role, old.status, old.username) then
    raise exception 'Not allowed to change account fields';
  end if;
  return new;
end $$;
create trigger protect_profile_fields before update on public.profiles
  for each row execute function public.protect_profile_fields();

create policy "Read own profile" on public.profiles for select to authenticated using (id = auth.uid());
create policy "Update own profile" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Links typed by users are rendered as <a href>, so block javascript: and similar.
do $$
declare r record;
begin
  for r in select * from (values ('social_links','url'), ('projects','live_url'), ('projects','github_url'),
    ('projects','video_url'), ('navigation','href'), ('footer_links','href'), ('profiles','website')) as v(t, col) loop
    execute format('alter table public.%I add constraint %I check (%I is null or %I = '''' or %I ~* %L)',
      r.t, r.t || '_' || r.col || '_safe', r.col, r.col, r.col, '^\s*(https?:|mailto:|tel:|/|#)');
  end loop;
end $$;

-- 2. Ownership ----------------------------------------------------------------
do $$
declare t text; c record; owner uuid;
begin
  select id into owner from public.profiles where username = 'emerson2222';
  if owner is null then raise exception 'No admin account found to own the existing content'; end if;

  -- drop every old content policy; they are recreated below
  for c in select tablename, policyname from pg_policies where schemaname = 'public' and tablename <> 'profiles' loop
    execute format('drop policy %I on public.%I', c.policyname, c.tablename);
  end loop;

  foreach t in array array['settings','social_links','statistics','categories','technologies','services',
    'projects','gallery_albums','gallery_images','activities','skills','testimonials','blog_categories',
    'blog_posts','blog_tags','faqs','messages','navigation','footer_links','media_library','visitor_logs',
    'seo_settings','value_propositions','pricing_plans'] loop
    execute format('alter table public.%I add column owner_id uuid default auth.uid() references public.profiles(id) on delete cascade', t);
    execute format('alter table public.%I disable trigger user', t);
    execute format('update public.%I set owner_id = %L', t, owner);
    execute format('alter table public.%I enable trigger user', t);
    execute format('create index %I on public.%I (owner_id)', t || '_owner_idx', t);
    if t <> 'visitor_logs' then
      execute format('alter table public.%I alter column owner_id set not null', t);
    end if;
    if t not in ('messages','visitor_logs') then
      execute format('create policy "Owner manages" on public.%I for all to authenticated
        using (owner_id = auth.uid() and public.is_approved()) with check (owner_id = auth.uid() and public.is_approved())', t);
    end if;
  end loop;
end $$;

-- slugs, setting keys and SEO pages are unique per user, not across the whole site
alter table public.settings add constraint settings_owner_key unique (owner_id, key);
alter table public.seo_settings drop constraint seo_settings_page_key, add constraint seo_settings_owner_page unique (owner_id, page);
do $$
declare t text;
begin
  foreach t in array array['categories','services','projects','gallery_albums','blog_categories','blog_posts','blog_tags'] loop
    execute format('alter table public.%I drop constraint %I, add constraint %I unique (owner_id, slug)',
      t, t || '_slug_key', t || '_owner_slug');
  end loop;
end $$;

-- 3. What visitors can read ---------------------------------------------------
do $$
declare r record;
begin
  for r in select * from (values
    ('activities','visibility = ''public'''), ('blog_categories','is_active'), ('blog_posts','status = ''published'''),
    ('blog_tags','true'), ('categories','is_active'), ('faqs','is_active'), ('footer_links','is_active'),
    ('gallery_albums','is_active'), ('gallery_images','is_active'), ('navigation','is_active'),
    ('pricing_plans','is_active'), ('projects','status = ''published'''), ('seo_settings','true'),
    ('services','is_published'), ('settings','true'), ('skills','is_active'), ('social_links','is_active'),
    ('statistics','is_active'), ('technologies','true'), ('testimonials','is_published'),
    ('value_propositions','is_active')) as v(t, cond) loop
    execute format('create policy "Public read" on public.%I for select using (%s and public.is_approved(owner_id))', r.t, r.cond);
  end loop;

  -- child rows follow their parent: visible only if the parent is visible, editable only by its owner
  for r in select * from (values
    ('activity_images','activities','activity_id'), ('project_images','projects','project_id'),
    ('project_tags','projects','project_id'), ('project_technologies','projects','project_id'),
    ('service_features','services','service_id'), ('service_gallery','services','service_id'),
    ('blog_post_tags','blog_posts','post_id')) as v(t, parent, fk) loop
    execute format('create policy "Public read" on public.%1$I for select using
      (exists (select 1 from public.%2$I p where p.id = %1$I.%3$I))', r.t, r.parent, r.fk);
    execute format('create policy "Owner manages" on public.%1$I for all to authenticated
      using (public.is_approved() and exists (select 1 from public.%2$I p where p.id = %1$I.%3$I and p.owner_id = auth.uid()))
      with check (public.is_approved() and exists (select 1 from public.%2$I p where p.id = %1$I.%3$I and p.owner_id = auth.uid()))', r.t, r.parent, r.fk);
  end loop;
end $$;

-- 4. Messages and visits -------------------------------------------------------
create policy "Anyone can send to a portfolio" on public.messages for insert
  with check (public.is_approved(owner_id) and status = 'unread');
create policy "Owner reads" on public.messages for select to authenticated using (owner_id = auth.uid() and public.is_approved());
create policy "Owner updates" on public.messages for update to authenticated
  using (owner_id = auth.uid() and public.is_approved()) with check (owner_id = auth.uid());
create policy "Owner deletes" on public.messages for delete to authenticated using (owner_id = auth.uid() and public.is_approved());
create policy "Anyone can log visits" on public.visitor_logs for insert with check (owner_id is null or public.is_approved(owner_id));
create policy "Owner reads" on public.visitor_logs for select to authenticated using (owner_id = auth.uid() and public.is_approved());

-- 5. Starter content when an account is admitted -------------------------------
create function public.seed_portfolio() returns trigger
language plpgsql security definer set search_path = public as $$
declare src uuid; display text := coalesce(nullif(trim(new.full_name), ''), new.username);
begin
  if exists (select 1 from settings where owner_id = new.id) then return new; end if;
  select id into src from profiles where role = 'admin' order by created_at limit 1;
  insert into settings (owner_id, key, value)
    select new.id, k, to_jsonb(v) from (values ('site_name', display), ('hero_name', display)) as s(k, v);
  insert into categories (owner_id, name, slug, description, icon, color, type, is_active, sort_order)
    select new.id, name, slug, description, icon, color, type, is_active, sort_order from categories where owner_id = src;
  insert into navigation (owner_id, label, href, sort_order, is_active, open_in_new_tab)
    select new.id, label, href, sort_order, is_active, open_in_new_tab from navigation where owner_id = src and parent_id is null;
  insert into footer_links (owner_id, section, label, href, sort_order, is_active)
    select new.id, section, label, href, sort_order, is_active from footer_links where owner_id = src and section <> 'Services';
  insert into value_propositions (owner_id, title, description, icon, icon_color, icon_bg, sort_order, is_active)
    select new.id, title, description, icon, icon_color, icon_bg, sort_order, is_active from value_propositions where owner_id = src;
  return new;
end $$;
create trigger seed_portfolio after update of status on public.profiles
  for each row when (new.status = 'approved' and old.status is distinct from 'approved')
  execute function public.seed_portfolio();

-- 6. Files: each user writes only inside a folder named after their id ---------
create function public.own_file_count() returns bigint
language sql stable security definer set search_path = public, storage as $$
  select count(*) from storage.objects where name like auth.uid()::text || '/%'
$$;
create policy "Users upload own files" on storage.objects for insert to authenticated
  with check (bucket_id in ('media','avatars') and public.is_approved()
    and (storage.foldername(name))[1] = auth.uid()::text and public.own_file_count() < 200);
create policy "Users delete own files" on storage.objects for delete to authenticated
  using (bucket_id in ('media','avatars') and public.is_approved() and (storage.foldername(name))[1] = auth.uid()::text);

-- Keeps the previous single-user site working until the new code is deployed (004 removes these).
alter table public.blog_posts drop constraint blog_posts_owner_id_fkey;  -- old code embeds profiles without a hint
create function public.default_message_owner() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.owner_id is null then
    select id into new.owner_id from profiles where role = 'admin' order by created_at limit 1;
  end if;
  return new;
end $$;
create trigger default_message_owner before insert on public.messages
  for each row execute function public.default_message_owner();

commit;
