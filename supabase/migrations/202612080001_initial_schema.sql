-- Niche Minds: Initial Normalized PostgreSQL Schema
-- Extensions
create extension if not exists "pgcrypto";
create extension if not exists "pg_trgm";

-- 1. Profiles (private email stays in auth.users, never exposed here)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null check (char_length(username) between 3 and 30 and username ~ '^[a-zA-Z0-9_]+$'),
  full_name text not null check (char_length(full_name) between 1 and 80),
  avatar_url text,
  bio text default '',
  conversation_topics text default '',
  city text default '',
  state text default '',
  country text default 'India',
  role text not null default 'user' check (role in ('user', 'moderator', 'admin')),
  account_status text not null default 'active' check (account_status in ('active', 'suspended', 'banned', 'deactivation_requested')),
  is_discoverable boolean not null default true,
  email_digest boolean not null default true,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Interests
create table if not exists public.interests (
  id uuid primary key default gen_random_uuid(),
  name text unique not null check (char_length(name) between 2 and 50),
  category text not null,
  is_custom boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 3. User Interests
create table if not exists public.user_interests (
  user_id uuid not null references public.profiles(id) on delete cascade,
  interest_id uuid not null references public.interests(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, interest_id)
);

-- 4. User Languages
create table if not exists public.user_languages (
  user_id uuid not null references public.profiles(id) on delete cascade,
  language text not null check (language in ('English', 'Hindi', 'Odia')),
  created_at timestamptz not null default now(),
  primary key (user_id, language)
);

-- 5. Communities
create table if not exists public.communities (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  category text not null,
  description text not null,
  cover_url text,
  languages text not null default 'English',
  channels text[] not null default array['# general'],
  rules text[] not null default array[]::text[],
  is_private boolean not null default false,
  member_count integer not null default 0,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Community Members
create table if not exists public.community_members (
  community_id uuid not null references public.communities(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (community_id, user_id)
);

-- 7. Community Moderators
create table if not exists public.community_moderators (
  community_id uuid not null references public.communities(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  assigned_at timestamptz not null default now(),
  primary key (community_id, user_id)
);

-- 8. Discussions
create table if not exists public.discussions (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.communities(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  channel text not null default '# general',
  title text not null check (char_length(title) between 3 and 200),
  content text not null check (char_length(content) between 1 and 10000),
  tags text[] not null default array[]::text[],
  reaction_count integer not null default 0,
  comment_count integer not null default 0,
  is_removed boolean not null default false,
  search_vector tsvector generated always as (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(content, '')), 'B')
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 9. Discussion Comments (depth <= 3 enforced at DB level)
create table if not exists public.discussion_comments (
  id uuid primary key default gen_random_uuid(),
  discussion_id uuid not null references public.discussions(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  parent_id uuid references public.discussion_comments(id) on delete cascade,
  depth smallint not null default 0 check (depth >= 0 and depth <= 3),
  content text not null check (char_length(content) between 1 and 4000),
  reaction_count integer not null default 0,
  is_removed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 10. Discussion Reactions
create table if not exists public.discussion_reactions (
  discussion_id uuid not null references public.discussions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (discussion_id, user_id)
);

-- 11. Comment Reactions
create table if not exists public.comment_reactions (
  comment_id uuid not null references public.discussion_comments(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (comment_id, user_id)
);

-- 12. Connections
create table if not exists public.connections (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  addressee_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint connections_no_self check (requester_id <> addressee_id),
  constraint connections_unique_pair unique (requester_id, addressee_id)
);

-- 13. Notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  type text not null check (type in ('connection_request', 'connection_accepted', 'discussion_reply', 'comment_reply', 'mention', 'community_announcement')),
  title text not null,
  body text default '',
  link_path text default '/discover',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- 14. Blocked Users
create table if not exists public.blocked_users (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  constraint blocked_no_self check (blocker_id <> blocked_id)
);

-- 15. Reports
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('user', 'discussion', 'comment')),
  target_id uuid not null,
  category text not null check (category in ('harassment', 'hate_speech', 'spam', 'misinformation', 'inappropriate_content', 'threats', 'other')),
  reason text default '',
  status text not null default 'pending' check (status in ('pending', 'under_review', 'resolved', 'dismissed')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  resolution_note text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_profiles_username_trgm on public.profiles using gin (username gin_trgm_ops);
create index if not exists idx_profiles_full_name_trgm on public.profiles using gin (full_name gin_trgm_ops);
create index if not exists idx_communities_category on public.communities(category);
create index if not exists idx_discussions_community_created on public.discussions(community_id, created_at desc);
create index if not exists idx_discussions_popular on public.discussions(reaction_count desc, comment_count desc);
create index if not exists idx_discussions_search on public.discussions using gin (search_vector);
create index if not exists idx_comments_discussion_created on public.discussion_comments(discussion_id, created_at asc);
create index if not exists idx_notifications_user_unread on public.notifications(user_id, is_read, created_at desc);
create index if not exists idx_reports_status_created on public.reports(status, created_at desc);

-- Timestamp trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();

drop trigger if exists trg_communities_updated_at on public.communities;
create trigger trg_communities_updated_at before update on public.communities for each row execute function public.set_updated_at();

drop trigger if exists trg_discussions_updated_at on public.discussions;
create trigger trg_discussions_updated_at before update on public.discussions for each row execute function public.set_updated_at();

drop trigger if exists trg_comments_updated_at on public.discussion_comments;
create trigger trg_comments_updated_at before update on public.discussion_comments for each row execute function public.set_updated_at();

drop trigger if exists trg_connections_updated_at on public.connections;
create trigger trg_connections_updated_at before update on public.connections for each row execute function public.set_updated_at();

drop trigger if exists trg_reports_updated_at on public.reports;
create trigger trg_reports_updated_at before update on public.reports for each row execute function public.set_updated_at();

-- Auto-create profile on signup (role is always 'user')
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base_username text;
  final_username text;
begin
  base_username := coalesce(
    nullif(regexp_replace(coalesce(new.raw_user_meta_data->>'username', ''), '[^a-zA-Z0-9_]', '', 'g'), ''),
    'curious_' || substr(replace(new.id::text, '-', ''), 1, 8)
  );
  final_username := base_username;
  if exists (select 1 from public.profiles where username = final_username) then
    final_username := substr(base_username, 1, 20) || '_' || substr(replace(new.id::text, '-', ''), 1, 6);
  end if;

  insert into public.profiles (id, username, full_name, avatar_url, role)
  values (
    new.id,
    final_username,
    coalesce(nullif(new.raw_user_meta_data->>'full_name', ''), 'Curious Mind'),
    new.raw_user_meta_data->>'avatar_url',
    'user'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Prevent users from escalating their own role or unbanning themselves
create or replace function public.prevent_privilege_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  caller_role text;
begin
  if auth.uid() is null then
    return new;
  end if;

  select role into caller_role from public.profiles where id = auth.uid();

  if coalesce(caller_role, 'user') <> 'admin' then
    if new.role <> old.role then
      raise exception 'Only administrators can change user roles.';
    end if;
    if new.account_status <> old.account_status and new.account_status <> 'deactivation_requested' then
      raise exception 'Only administrators can modify account moderation status.';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_profiles_prevent_escalation on public.profiles;
create trigger trg_profiles_prevent_escalation
before update on public.profiles
for each row execute function public.prevent_privilege_escalation();

-- Counter triggers
create or replace function public.sync_community_member_count()
returns trigger
language plpgsql
security definer
as $$
begin
  if tg_op = 'INSERT' then
    update public.communities set member_count = member_count + 1 where id = new.community_id;
  elsif tg_op = 'DELETE' then
    update public.communities set member_count = greatest(0, member_count - 1) where id = old.community_id;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_community_member_count on public.community_members;
create trigger trg_community_member_count
after insert or delete on public.community_members
for each row execute function public.sync_community_member_count();

create or replace function public.sync_discussion_reaction_count()
returns trigger
language plpgsql
security definer
as $$
begin
  if tg_op = 'INSERT' then
    update public.discussions set reaction_count = reaction_count + 1 where id = new.discussion_id;
  elsif tg_op = 'DELETE' then
    update public.discussions set reaction_count = greatest(0, reaction_count - 1) where id = old.discussion_id;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_discussion_reaction_count on public.discussion_reactions;
create trigger trg_discussion_reaction_count
after insert or delete on public.discussion_reactions
for each row execute function public.sync_discussion_reaction_count();

create or replace function public.sync_discussion_comment_count()
returns trigger
language plpgsql
security definer
as $$
begin
  if tg_op = 'INSERT' then
    update public.discussions set comment_count = comment_count + 1 where id = new.discussion_id;
  elsif tg_op = 'DELETE' then
    update public.discussions set comment_count = greatest(0, comment_count - 1) where id = old.discussion_id;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_discussion_comment_count on public.discussion_comments;
create trigger trg_discussion_comment_count
after insert or delete on public.discussion_comments
for each row execute function public.sync_discussion_comment_count();

create or replace function public.sync_comment_reaction_count()
returns trigger
language plpgsql
security definer
as $$
begin
  if tg_op = 'INSERT' then
    update public.discussion_comments set reaction_count = reaction_count + 1 where id = new.comment_id;
  elsif tg_op = 'DELETE' then
    update public.discussion_comments set reaction_count = greatest(0, reaction_count - 1) where id = old.comment_id;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_comment_reaction_count on public.comment_reactions;
create trigger trg_comment_reaction_count
after insert or delete on public.comment_reactions
for each row execute function public.sync_comment_reaction_count();

-- Notification triggers
create or replace function public.notify_on_connection_change()
returns trigger
language plpgsql
security definer
as $$
declare
  actor_name text;
begin
  if tg_op = 'INSERT' and new.status = 'pending' then
    select full_name into actor_name from public.profiles where id = new.requester_id;
    insert into public.notifications (user_id, actor_id, type, title, body, link_path)
    values (
      new.addressee_id,
      new.requester_id,
      'connection_request',
      coalesce(actor_name, 'Someone') || ' sent you a connection request.',
      'Shared curiosity match',
      '/notifications'
    );
  elsif tg_op = 'UPDATE' and old.status = 'pending' and new.status = 'accepted' then
    select full_name into actor_name from public.profiles where id = new.addressee_id;
    insert into public.notifications (user_id, actor_id, type, title, body, link_path)
    values (
      new.requester_id,
      new.addressee_id,
      'connection_accepted',
      coalesce(actor_name, 'Someone') || ' accepted your connection request.',
      'You are now connected.',
      '/people'
    );
  end if;
  return new;
end;
$$;

drop trigger if exists trg_notify_connection on public.connections;
create trigger trg_notify_connection
after insert or update on public.connections
for each row execute function public.notify_on_connection_change();

create or replace function public.notify_on_comment()
returns trigger
language plpgsql
security definer
as $$
declare
  actor_name text;
  disc_author uuid;
  disc_title text;
  parent_author uuid;
begin
  select full_name into actor_name from public.profiles where id = new.author_id;
  select author_id, title into disc_author, disc_title from public.discussions where id = new.discussion_id;

  if new.parent_id is not null then
    select author_id into parent_author from public.discussion_comments where id = new.parent_id;
    if parent_author is not null and parent_author <> new.author_id then
      insert into public.notifications (user_id, actor_id, type, title, body, link_path)
      values (
        parent_author,
        new.author_id,
        'comment_reply',
        coalesce(actor_name, 'Someone') || ' replied to your comment.',
        left(new.content, 120),
        '/discussions/' || new.discussion_id::text
      );
    end if;
  elsif disc_author is not null and disc_author <> new.author_id then
    insert into public.notifications (user_id, actor_id, type, title, body, link_path)
    values (
      disc_author,
      new.author_id,
      'discussion_reply',
      coalesce(actor_name, 'Someone') || ' replied in "' || left(coalesce(disc_title, 'your thread'), 60) || '"',
      left(new.content, 120),
      '/discussions/' || new.discussion_id::text
    );
  end if;

  return new;
end;
$$;

drop trigger if exists trg_notify_comment on public.discussion_comments;
create trigger trg_notify_comment
after insert on public.discussion_comments
for each row execute function public.notify_on_comment();

-- Weighted People Discovery RPC (60% interests, 25% topics, 10% language, 5% location)
create or replace function public.get_people_recommendations(
  p_user_id uuid,
  p_limit integer default 24
)
returns table (
  id uuid,
  username text,
  full_name text,
  avatar_url text,
  bio text,
  conversation_topics text,
  city text,
  state text,
  shared_interests text[],
  shared_interests_count integer,
  shared_communities_count integer,
  languages text[],
  match_percentage integer
)
language sql
stable
security definer
set search_path = public
as $$
  with me as (
    select
      p.id,
      lower(coalesce(p.city, '')) as my_city,
      lower(coalesce(p.state, '')) as my_state,
      coalesce(p.conversation_topics, '') as my_topics
    from public.profiles p
    where p.id = p_user_id
  ),
  my_interests as (
    select interest_id from public.user_interests where user_id = p_user_id
  ),
  my_interest_count as (
    select greatest(1, count(*))::numeric as cnt from my_interests
  ),
  my_langs as (
    select language from public.user_languages where user_id = p_user_id
  ),
  my_comms as (
    select community_id from public.community_members where user_id = p_user_id
  ),
  candidates as (
    select
      p.id,
      p.username,
      p.full_name,
      p.avatar_url,
      p.bio,
      p.conversation_topics,
      p.city,
      p.state,
      array_remove(array_agg(distinct case when mi.interest_id is not null then i.name end), null) as shared_interests,
      count(distinct mi.interest_id)::integer as shared_interests_count,
      (select count(*)::integer from public.community_members cm join my_comms mc on mc.community_id = cm.community_id where cm.user_id = p.id) as shared_communities_count,
      coalesce((select array_agg(ul.language order by ul.language) from public.user_languages ul where ul.user_id = p.id), array[]::text[]) as languages,
      (
        -- 60% shared interests
        (least(1.0, count(distinct mi.interest_id)::numeric / (select cnt from my_interest_count)) * 60.0)
        +
        -- 25% conversation topics similarity (trigram similarity fallback)
        (coalesce(similarity(lower(coalesce(p.conversation_topics, '')), lower((select my_topics from me))), 0.0) * 25.0)
        +
        -- 10% language compatibility
        (case when exists (
          select 1 from public.user_languages ul join my_langs ml on ml.language = ul.language where ul.user_id = p.id
        ) then 10.0 else 0.0 end)
        +
        -- 5% location relevance
        (case
          when lower(coalesce(p.city, '')) <> '' and lower(coalesce(p.city, '')) = (select my_city from me) then 5.0
          when lower(coalesce(p.state, '')) <> '' and lower(coalesce(p.state, '')) = (select my_state from me) then 3.0
          else 0.0
        end)
      )::integer as raw_score
    from public.profiles p
    left join public.user_interests ui on ui.user_id = p.id
    left join public.interests i on i.id = ui.interest_id
    left join my_interests mi on mi.interest_id = ui.interest_id
    where p.id <> p_user_id
      and p.is_discoverable = true
      and p.account_status = 'active'
      and not exists (
        select 1 from public.blocked_users b
        where (b.blocker_id = p_user_id and b.blocked_id = p.id)
           or (b.blocker_id = p.id and b.blocked_id = p_user_id)
      )
    group by p.id
  )
  select
    c.id,
    c.username,
    c.full_name,
    c.avatar_url,
    c.bio,
    c.conversation_topics,
    c.city,
    c.state,
    c.shared_interests,
    c.shared_interests_count,
    c.shared_communities_count,
    c.languages,
    least(100, greatest(0, c.raw_score)) as match_percentage
  from candidates c
  order by match_percentage desc, c.shared_interests_count desc, c.full_name asc
  limit p_limit;
$$;

-- Enable Realtime on core interactive tables
alter publication supabase_realtime add table public.discussions;
alter publication supabase_realtime add table public.discussion_comments;
alter publication supabase_realtime add table public.notifications;
