-- GC Community: Supabase schema
-- Apply in the Supabase SQL Editor. All private messaging is protected by RLS.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null,
  created_at timestamptz not null default now(),
  constraint profiles_username_format check (username ~ '^[A-Za-z0-9_]{3,20}$')
);
create unique index if not exists profiles_username_lower_unique on public.profiles (lower(username));

create or replace function public.gc_create_profile()
returns trigger language plpgsql security definer set search_path = public
as $$
declare chosen text;
begin
  chosen := coalesce(new.raw_user_meta_data->>'username', '');
  if chosen !~ '^[A-Za-z0-9_]{3,20}$' then
    raise exception 'Username must be 3-20 letters, numbers, or underscores';
  end if;
  insert into public.profiles(id, username) values(new.id, chosen);
  return new;
end;
$$;
drop trigger if exists gc_auth_user_profile on auth.users;
create trigger gc_auth_user_profile after insert on auth.users
for each row execute procedure public.gc_create_profile();

create table if not exists public.forum_posts (
  id bigint generated always as identity primary key,
  author_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 3 and 120),
  body text not null check (char_length(body) between 1 and 10000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  locked boolean not null default false
);
create index if not exists forum_posts_created_idx on public.forum_posts(created_at desc);

create table if not exists public.forum_replies (
  id bigint generated always as identity primary key,
  post_id bigint not null references public.forum_posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now()
);
create index if not exists forum_replies_post_idx on public.forum_replies(post_id, created_at);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now()
);
create table if not exists public.conversation_members (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  last_read_at timestamptz,
  primary key(conversation_id, user_id)
);
create index if not exists conversation_members_user_idx on public.conversation_members(user_id);

create table if not exists public.messages (
  id bigint generated always as identity primary key,
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);
create index if not exists messages_conversation_idx on public.messages(conversation_id, created_at);

create table if not exists public.user_blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create table if not exists public.user_reports (
  id bigint generated always as identity primary key,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reported_user_id uuid references public.profiles(id) on delete set null,
  post_id bigint references public.forum_posts(id) on delete set null,
  message_id bigint references public.messages(id) on delete set null,
  reason text not null check (reason in ('spam','harassment','inappropriate','impersonation','other')),
  details text not null default '' check (char_length(details) <= 2000),
  created_at timestamptz not null default now(),
  check (reported_user_id is not null or post_id is not null or message_id is not null)
);

create or replace function public.gc_start_direct_chat(p_username text)
returns uuid language plpgsql security definer set search_path = public
as $$
declare target_id uuid; new_conversation uuid;
begin
  if auth.uid() is null then raise exception 'Sign in required'; end if;
  select id into target_id from public.profiles where lower(username)=lower(trim(p_username));
  if target_id is null then raise exception 'User not found'; end if;
  if target_id = auth.uid() then raise exception 'You cannot message yourself'; end if;
  if exists(select 1 from public.user_blocks b where
    (b.blocker_id=auth.uid() and b.blocked_id=target_id) or
    (b.blocker_id=target_id and b.blocked_id=auth.uid())) then
    raise exception 'Messaging is unavailable for this user';
  end if;
  select cm1.conversation_id into new_conversation
  from public.conversation_members cm1
  join public.conversation_members cm2 on cm2.conversation_id=cm1.conversation_id
  where cm1.user_id=auth.uid() and cm2.user_id=target_id
    and (select count(*) from public.conversation_members cm3 where cm3.conversation_id=cm1.conversation_id)=2
  limit 1;
  if new_conversation is not null then return new_conversation; end if;
  insert into public.conversations default values returning id into new_conversation;
  insert into public.conversation_members(conversation_id,user_id)
  values(new_conversation,auth.uid()),(new_conversation,target_id);
  return new_conversation;
end;
$$;
revoke all on function public.gc_start_direct_chat(text) from public;
grant execute on function public.gc_start_direct_chat(text) to authenticated;

create or replace function public.gc_is_conversation_member(cid uuid)
returns boolean language sql stable security definer set search_path = public
as $ select exists(select 1 from public.conversation_members where conversation_id=cid and user_id=auth.uid()) $;

create or replace function public.gc_can_send_message(cid uuid)
returns boolean language sql stable security definer set search_path = public
as $
  select public.gc_is_conversation_member(cid)
  and not exists (
    select 1 from public.conversation_members other
    join public.user_blocks b on
      (b.blocker_id=auth.uid() and b.blocked_id=other.user_id) or
      (b.blocker_id=other.user_id and b.blocked_id=auth.uid())
    where other.conversation_id=cid and other.user_id<>auth.uid()
  )
$;
revoke all on function public.gc_can_send_message(uuid) from public;
grant execute on function public.gc_can_send_message(uuid) to authenticated;

alter table public.profiles enable row level security;
alter table public.forum_posts enable row level security;
alter table public.forum_replies enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;
alter table public.user_blocks enable row level security;
alter table public.user_reports enable row level security;

drop policy if exists "Profiles are discoverable by username" on public.profiles;
create policy "Profiles are discoverable by username" on public.profiles for select to authenticated using (true);
drop policy if exists "Users update their own profile" on public.profiles;
create policy "Users update their own profile" on public.profiles for update to authenticated using (id=auth.uid()) with check (id=auth.uid());

drop policy if exists "Forum posts are public to signed-in users" on public.forum_posts;
create policy "Forum posts are public to signed-in users" on public.forum_posts for select to authenticated using (true);
drop policy if exists "Signed-in users create forum posts" on public.forum_posts;
create policy "Signed-in users create forum posts" on public.forum_posts for insert to authenticated with check (author_id=auth.uid());
drop policy if exists "Authors edit their own posts" on public.forum_posts;
create policy "Authors edit their own posts" on public.forum_posts for update to authenticated using (author_id=auth.uid()) with check (author_id=auth.uid());
drop policy if exists "Authors delete their own posts" on public.forum_posts;
create policy "Authors delete their own posts" on public.forum_posts for delete to authenticated using (author_id=auth.uid());

drop policy if exists "Forum replies are public to signed-in users" on public.forum_replies;
create policy "Forum replies are public to signed-in users" on public.forum_replies for select to authenticated using (true);
drop policy if exists "Signed-in users reply" on public.forum_replies;
create policy "Signed-in users reply" on public.forum_replies for insert to authenticated with check (author_id=auth.uid() and exists(select 1 from public.forum_posts p where p.id=post_id and not p.locked));
drop policy if exists "Authors delete own replies" on public.forum_replies;
create policy "Authors delete own replies" on public.forum_replies for delete to authenticated using (author_id=auth.uid());

drop policy if exists "Members see their conversations" on public.conversations;
create policy "Members see their conversations" on public.conversations for select to authenticated using (public.gc_is_conversation_member(id));
drop policy if exists "Members see membership list" on public.conversation_members;
create policy "Members see membership list" on public.conversation_members for select to authenticated using (public.gc_is_conversation_member(conversation_id));
drop policy if exists "Members read their messages" on public.messages;
create policy "Members read their messages" on public.messages for select to authenticated using (public.gc_is_conversation_member(conversation_id));
drop policy if exists "Members send messages" on public.messages;
create policy "Members send messages" on public.messages for insert to authenticated with check (
  sender_id=auth.uid() and public.gc_can_send_message(conversation_id)
);
drop policy if exists "Users see blocks they created" on public.user_blocks;
create policy "Users see blocks they created" on public.user_blocks for select to authenticated using (blocker_id=auth.uid());
drop policy if exists "Users block others" on public.user_blocks;
create policy "Users block others" on public.user_blocks for insert to authenticated with check (blocker_id=auth.uid());
drop policy if exists "Users unblock others" on public.user_blocks;
create policy "Users unblock others" on public.user_blocks for delete to authenticated using (blocker_id=auth.uid());
drop policy if exists "Users submit reports" on public.user_reports;
create policy "Users submit reports" on public.user_reports for insert to authenticated with check (reporter_id=auth.uid());
drop policy if exists "Users view their own reports" on public.user_reports;
create policy "Users view their own reports" on public.user_reports for select to authenticated using (reporter_id=auth.uid());

grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.forum_posts to authenticated;
grant select, insert, delete on public.forum_replies to authenticated;
grant select on public.conversations, public.conversation_members to authenticated;
grant select, insert on public.messages to authenticated;
grant select, insert, delete on public.user_blocks to authenticated;
grant select, insert on public.user_reports to authenticated;
grant usage, select on all sequences in schema public to authenticated;
