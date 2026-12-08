import { getSupabaseClient } from '../integrations/supabase/client';
import { Connection, PersonRecommendation } from '../types/database';

export async function getPeopleRecommendations(
  userId: string,
  limit = 24
): Promise<PersonRecommendation[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.rpc('get_people_recommendations', {
    p_user_id: userId,
    p_limit: limit,
  });

  if (error) throw error;
  return (data ?? []) as PersonRecommendation[];
}

export async function listConnections(userId: string): Promise<Connection[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('connections')
    .select(
      '*, requester:profiles!connections_requester_id_fkey(*), addressee:profiles!connections_addressee_id_fkey(*)'
    )
    .or(`requester_id.eq.${userId},addressee_id.eq.${userId}`)
    .order('updated_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as Connection[];
}

export async function sendConnectionRequest(requesterId: string, addresseeId: string) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('connections')
    .insert({ requester_id: requesterId, addressee_id: addresseeId, status: 'pending' })
    .select('*')
    .single();
  if (error) throw error;
  return data as Connection;
}

export async function respondConnectionRequest(
  connectionId: string,
  status: 'accepted' | 'rejected'
) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('connections')
    .update({ status })
    .eq('id', connectionId)
    .select('*')
    .single();
  if (error) throw error;
  return data as Connection;
}

export async function removeConnection(connectionId: string) {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from('connections').delete().eq('id', connectionId);
  if (error) throw error;
}
