-- Niche Minds: Row Level Security (RLS) & Storage Policies

-- Helper functions
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and account_status = 'active'
  );
$$;

create or replace function public.is_moderator_or_admin(p_community_id uuid default null)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin', 'moderator') and account_status = 'active'
  ) or (
    p_community_id is not null and exists (
      select 1 from public.community_moderators
      where community_id = p_community_id and user_id = auth.uid()
    )
  );
$$;

create or replace function public.is_blocked_between(a uuid, b uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.blocked_users
    where (blocker_id = a and blocked_id = b)
       or (blocker_id = b and blocked_id = a)
  );
$$;

-- Enable RLS on all 15 tables
alter table public.profiles enable row level security;
alter table public.interests enable row level security;
alter table public.user_interests enable row level security;
alter table public.user_languages enable row level security;
alter table public.communities enable row level security;
alter table public.community_members enable row level security;
alter table public.community_moderators enable row level security;
alter table public.discussions enable row level security;
alter table public.discussion_comments enable row level security;
alter table public.discussion_reactions enable row level security;
alter table public.comment_reactions enable row level security;
alter table public.connections enable row level security;
alter table public.notifications enable row level security;
alter table public.blocked_users enable row level security;
alter table public.reports enable row level security;

-- PROFILES
create policy "Profiles readable by active users (excluding blocked)" on public.profiles
  for select using (
    auth.uid() = id
    or public.is_admin()
    or (account_status = 'active' and not public.is_blocked_between(auth.uid(), id))
  );

create policy "Users update own profile" on public.profiles
  for update using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

-- INTERESTS
create policy "Interests readable by everyone" on public.interests
  for select using (true);

create policy "Authenticated users can propose custom interests" on public.interests
  for insert with check (auth.uid() is not null and (is_custom = true or public.is_admin()));

-- USER INTERESTS & USER LANGUAGES
create policy "User interests readable by all" on public.user_interests
  for select using (true);

create policy "Users manage own interests" on public.user_interests
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "User languages readable by all" on public.user_languages
  for select using (true);

create policy "Users manage own languages" on public.user_languages
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- COMMUNITIES
create policy "Public communities readable by all; private by members/mods" on public.communities
  for select using (
    not is_private
    or public.is_admin()
    or exists (
      select 1 from public.community_members cm
      where cm.community_id = id and cm.user_id = auth.uid()
    )
  );

create policy "Only admins can create/update/delete communities" on public.communities
  for all using (public.is_admin())
  with check (public.is_admin());

-- COMMUNITY MEMBERS
create policy "Community members readable" on public.community_members
  for select using (true);

create policy "Users can join/leave communities as themselves" on public.community_members
  for insert with check (auth.uid() = user_id);

create policy "Users can leave communities" on public.community_members
  for delete using (auth.uid() = user_id or public.is_admin());

-- COMMUNITY MODERATORS
create policy "Moderators readable" on public.community_moderators
  for select using (true);

create policy "Only admins manage community moderators" on public.community_moderators
  for all using (public.is_admin())
  with check (public.is_admin());

-- DISCUSSIONS
create policy "Discussions readable unless removed, blocked, or private non-member" on public.discussions
  for select using (
    (not is_removed or public.is_moderator_or_admin(community_id))
    and not public.is_blocked_between(auth.uid(), author_id)
    and (
      exists (select 1 from public.communities c where c.id = community_id and not c.is_private)
      or exists (select 1 from public.community_members cm where cm.community_id = community_id and cm.user_id = auth.uid())
      or public.is_admin()
    )
  );

create policy "Authenticated active users create discussions" on public.discussions
  for insert with check (
    auth.uid() = author_id
    and exists (select 1 from public.profiles p where p.id = auth.uid() and p.account_status = 'active')
  );

create policy "Authors update own discussions; mods can remove" on public.discussions
  for update using (auth.uid() = author_id or public.is_moderator_or_admin(community_id))
  with check (auth.uid() = author_id or public.is_moderator_or_admin(community_id));

create policy "Authors delete own discussions; mods can delete" on public.discussions
  for delete using (auth.uid() = author_id or public.is_moderator_or_admin(community_id));

-- DISCUSSION COMMENTS
create policy "Comments readable unless removed or blocked" on public.discussion_comments
  for select using (
    (not is_removed or public.is_admin())
    and not public.is_blocked_between(auth.uid(), author_id)
  );

create policy "Authenticated active users create comments" on public.discussion_comments
  for insert with check (
    auth.uid() = author_id
    and exists (select 1 from public.profiles p where p.id = auth.uid() and p.account_status = 'active')
  );

create policy "Authors or mods update/delete comments" on public.discussion_comments
  for update using (auth.uid() = author_id or public.is_admin())
  with check (auth.uid() = author_id or public.is_admin());

create policy "Authors or admins delete comments" on public.discussion_comments
  for delete using (auth.uid() = author_id or public.is_admin());

-- REACTIONS
create policy "Discussion reactions readable" on public.discussion_reactions
  for select using (true);

create policy "Users toggle own discussion reactions" on public.discussion_reactions
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Comment reactions readable" on public.comment_reactions
  for select using (true);

create policy "Users toggle own comment reactions" on public.comment_reactions
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- CONNECTIONS
create policy "Users view own connections" on public.connections
  for select using (auth.uid() = requester_id or auth.uid() = addressee_id);

create policy "Users send connection requests" on public.connections
  for insert with check (auth.uid() = requester_id and not public.is_blocked_between(requester_id, addressee_id));

create policy "Addressee updates connection status" on public.connections
  for update using (auth.uid() = addressee_id or auth.uid() = requester_id)
  with check (auth.uid() = addressee_id or auth.uid() = requester_id);

create policy "Participants delete connections" on public.connections
  for delete using (auth.uid() = requester_id or auth.uid() = addressee_id);

-- NOTIFICATIONS
create policy "Users view own notifications" on public.notifications
  for select using (auth.uid() = user_id);

create policy "Users mark own notifications read" on public.notifications
  for update using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- BLOCKED USERS
create policy "Users view own blocked list" on public.blocked_users
  for select using (auth.uid() = blocker_id);

create policy "Users block/unblock others" on public.blocked_users
  for all using (auth.uid() = blocker_id)
  with check (auth.uid() = blocker_id);

-- REPORTS
create policy "Users view own reports; moderators/admins view all" on public.reports
  for select using (auth.uid() = reporter_id or public.is_moderator_or_admin());

create policy "Authenticated users submit reports" on public.reports
  for insert with check (auth.uid() = reporter_id);

create policy "Only moderators/admins update report status" on public.reports
  for update using (public.is_moderator_or_admin())
  with check (public.is_moderator_or_admin());

-- STORAGE BUCKET FOR AVATARS
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "Avatar images are publicly accessible"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "Users upload own avatar"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users update own avatar"
  on storage.objects for update
  using (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users delete own avatar"
  on storage.objects for delete
  using (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
