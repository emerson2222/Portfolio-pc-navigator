-- Run once, right after the multi-user code is live and before approving a second user.
begin;
alter table public.settings drop constraint settings_key_key;
alter table public.blog_posts add constraint blog_posts_owner_id_fkey
  foreign key (owner_id) references public.profiles(id) on delete cascade;
drop trigger default_message_owner on public.messages;
drop function public.default_message_owner();
commit;
