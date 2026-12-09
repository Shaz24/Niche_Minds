-- Fix match_percentage in get_people_recommendations:
-- 1. Symmetric interest overlap (Dice coefficient: 2 * shared / (mine + theirs))
-- 2. Handle missing optional fields (topics, languages, location) by normalizing over available weights
-- 3. Combine trigram similarity + keyword overlap for conversation_topics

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
      lower(trim(coalesce(p.city, ''))) as my_city,
      lower(trim(coalesce(p.state, ''))) as my_state,
      trim(coalesce(p.conversation_topics, '')) as my_topics
    from public.profiles p
    where p.id = p_user_id
  ),
  my_interests as (
    select interest_id from public.user_interests where user_id = p_user_id
  ),
  my_interest_count as (
    select count(*)::numeric as cnt from my_interests
  ),
  my_langs as (
    select language from public.user_languages where user_id = p_user_id
  ),
  my_lang_count as (
    select count(*)::integer as cnt from my_langs
  ),
  my_comms as (
    select community_id from public.community_members where user_id = p_user_id
  ),
  my_topic_words as (
    select distinct w
    from regexp_split_to_table(
      lower(regexp_replace((select my_topics from me), '[^a-z0-9\s]+', ' ', 'g')),
      '\s+'
    ) as w
    where length(w) >= 3
  ),
  my_topic_word_count as (
    select count(*)::numeric as cnt from my_topic_words
  ),
  raw_candidates as (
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
      count(distinct ui.interest_id)::numeric as their_interest_count,
      (
        select count(*)::integer
        from public.community_members cm
        join my_comms mc on mc.community_id = cm.community_id
        where cm.user_id = p.id
      ) as shared_communities_count,
      coalesce(
        (select array_agg(ul.language order by ul.language) from public.user_languages ul where ul.user_id = p.id),
        array[]::text[]
      ) as languages,
      exists (
        select 1
        from public.user_languages ul
        join my_langs ml on ml.language = ul.language
        where ul.user_id = p.id
      ) as has_shared_lang,
      (select count(*)::integer from public.user_languages ul where ul.user_id = p.id) as their_lang_count,
      lower(trim(coalesce(p.city, ''))) as their_city,
      lower(trim(coalesce(p.state, ''))) as their_state,
      trim(coalesce(p.conversation_topics, '')) as their_topics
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
  ),
  scored as (
    select
      rc.*,
      (select cnt from my_interest_count) as my_int_cnt,
      (select cnt from my_lang_count) as my_lang_cnt,
      (select my_city from me) as my_city,
      (select my_state from me) as my_state,
      (select my_topics from me) as my_topics,
      (select cnt from my_topic_word_count) as my_word_cnt,
      (
        select count(distinct w)::numeric
        from regexp_split_to_table(
          lower(regexp_replace(rc.their_topics, '[^a-z0-9\s]+', ' ', 'g')),
          '\s+'
        ) as w
        where length(w) >= 3
      ) as their_word_cnt,
      (
        select count(distinct w)::numeric
        from regexp_split_to_table(
          lower(regexp_replace(rc.their_topics, '[^a-z0-9\s]+', ' ', 'g')),
          '\s+'
        ) as w
        where length(w) >= 3
          and w in (select w from my_topic_words)
      ) as shared_word_cnt
    from raw_candidates rc
  ),
  weighted as (
    select
      s.*,
      -- 60% interests (symmetric Dice overlap; omitted only if both users have 0 interests)
      case when s.my_int_cnt > 0 or s.their_interest_count > 0 then 60.0 else 0.0 end as w_interests,
      case
        when s.my_int_cnt > 0 and s.their_interest_count > 0 then
          ((2.0 * s.shared_interests_count::numeric) / (s.my_int_cnt + s.their_interest_count)) * 60.0
        else 0.0
      end as s_interests,

      -- 25% conversation topics (active only when both users provided topics)
      case when s.my_topics <> '' and s.their_topics <> '' then 25.0 else 0.0 end as w_topics,
      case
        when s.my_topics <> '' and s.their_topics <> '' then
          greatest(
            coalesce(similarity(lower(s.their_topics), lower(s.my_topics)), 0.0),
            case
              when s.my_word_cnt > 0 and s.their_word_cnt > 0 then
                (2.0 * s.shared_word_cnt) / (s.my_word_cnt + s.their_word_cnt)
              else 0.0
            end
          ) * 25.0
        else 0.0
      end as s_topics,

      -- 10% language compatibility (active when both users selected >= 1 language)
      case when s.my_lang_cnt > 0 and s.their_lang_count > 0 then 10.0 else 0.0 end as w_lang,
      case
        when s.my_lang_cnt > 0 and s.their_lang_count > 0 and s.has_shared_lang then 10.0
        else 0.0
      end as s_lang,

      -- 5% location relevance (active when both users provided city or state)
      case
        when (s.my_city <> '' or s.my_state <> '') and (s.their_city <> '' or s.their_state <> '') then 5.0
        else 0.0
      end as w_loc,
      case
        when s.my_city <> '' and s.their_city <> '' and s.my_city = s.their_city then 5.0
        when s.my_state <> '' and s.their_state <> '' and s.my_state = s.their_state then 3.0
        else 0.0
      end as s_loc
    from scored s
  )
  select
    w.id,
    w.username,
    w.full_name,
    w.avatar_url,
    w.bio,
    w.conversation_topics,
    w.city,
    w.state,
    w.shared_interests,
    w.shared_interests_count,
    w.shared_communities_count,
    w.languages,
    case
      when (w.w_interests + w.w_topics + w.w_lang + w.w_loc) = 0 then 0
      else least(
        100,
        greatest(
          0,
          round(
            ((w.s_interests + w.s_topics + w.s_lang + w.s_loc) /
             (w.w_interests + w.w_topics + w.w_lang + w.w_loc)) * 100.0
          )::integer
        )
      )
    end as match_percentage
  from weighted w
  order by match_percentage desc, w.shared_interests_count desc, w.full_name asc
  limit p_limit;
$$;
