-- GC public community chat; private DMs remain isolated in public.messages.
create table if not exists public.community_messages (
  id bigint generated always as identity primary key,
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index if not exists community_messages_created_idx on public.community_messages(created_at desc);
alter table public.community_messages enable row level security;
drop policy if exists "Signed-in members read community chat" on public.community_messages;
create policy "Signed-in members read community chat" on public.community_messages for select to authenticated using (true);
drop policy if exists "Members send community chat messages" on public.community_messages;
create policy "Members send community chat messages" on public.community_messages for insert to authenticated with check (author_id = auth.uid());
grant select, insert on public.community_messages to authenticated;
grant usage, select on sequence public.community_messages_id_seq to authenticated;
