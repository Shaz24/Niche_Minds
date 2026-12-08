import { getSupabaseClient } from '../integrations/supabase/client';
import { Community, Discussion, Interest, Profile } from '../types/database';

export interface GlobalSearchResults {
  people: Profile[];
  communities: Community[];
  discussions: Discussion[];
  interests: Interest[];
}

export async function globalSearch(queryText: string): Promise<GlobalSearchResults> {
  const supabase = getSupabaseClient();
  const q = queryText.trim();
  if (!q) {
    return { people: [], communities: [], discussions: [], interests: [] };
  }

  const pattern = `%${q}%`;

  const [peopleRes, communitiesRes, discussionsRes, interestsRes] = await Promise.all([
    supabase
      .from('profiles')
      .select('*')
      .eq('account_status', 'active')
      .eq('is_discoverable', true)
      .or(`full_name.ilike.${pattern},username.ilike.${pattern},conversation_topics.ilike.${pattern}`)
      .limit(15),
    supabase
      .from('communities')
      .select('*')
      .or(`name.ilike.${pattern},description.ilike.${pattern},category.ilike.${pattern}`)
      .limit(15),
    supabase
      .from('discussions')
      .select(
        '*, author:profiles!discussions_author_id_fkey(id, username, full_name, avatar_url, city), community:communities(id, slug, name, category)'
      )
      .eq('is_removed', false)
      .or(`title.ilike.${pattern},content.ilike.${pattern}`)
      .order('created_at', { ascending: false })
      .limit(20),
    supabase.from('interests').select('*').ilike('name', pattern).limit(20),
  ]);

  if (peopleRes.error) throw peopleRes.error;
  if (communitiesRes.error) throw communitiesRes.error;
  if (discussionsRes.error) throw discussionsRes.error;
  if (interestsRes.error) throw interestsRes.error;

  return {
    people: (peopleRes.data ?? []) as Profile[],
    communities: (communitiesRes.data ?? []) as Community[],
    discussions: (discussionsRes.data ?? []) as Discussion[],
    interests: (interestsRes.data ?? []) as Interest[],
  };
}
