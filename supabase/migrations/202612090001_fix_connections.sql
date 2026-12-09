-- Fix connection notification link, search_path, and enable realtime for connections

create or replace function public.notify_on_connection_change()
returns trigger
language plpgsql
security definer
set search_path = public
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
      'Open Requests to accept or decline.',
      '/people?tab=requests'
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
      '/people?tab=connected'
    );
  end if;
  return new;
end;
$$;

update public.notifications
set link_path = '/people?tab=requests'
where type = 'connection_request'
  and (link_path is null or link_path = '/notifications');

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'connections'
  ) then
    alter publication supabase_realtime add table public.connections;
  end if;
end
$$;
