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

export type ConnectionRelationState =
  | 'none'
  | 'outgoing_pending'
  | 'incoming_pending'
  | 'accepted'
  | 'rejected';

export function getConnectionRelation(
  connections: Connection[],
  currentUserId: string | undefined,
  targetUserId: string
): { row: Connection | undefined; state: ConnectionRelationState } {
  if (!currentUserId || !targetUserId) {
    return { row: undefined, state: 'none' };
  }

  const matching = connections.filter(
    (c) =>
      (c.requester_id === currentUserId && c.addressee_id === targetUserId) ||
      (c.requester_id === targetUserId && c.addressee_id === currentUserId)
  );

  if (matching.length === 0) {
    return { row: undefined, state: 'none' };
  }

  const accepted = matching.find((c) => c.status === 'accepted');
  if (accepted) return { row: accepted, state: 'accepted' };

  const incoming = matching.find(
    (c) => c.status === 'pending' && c.addressee_id === currentUserId
  );
  if (incoming) return { row: incoming, state: 'incoming_pending' };

  const outgoing = matching.find(
    (c) => c.status === 'pending' && c.requester_id === currentUserId
  );
  if (outgoing) return { row: outgoing, state: 'outgoing_pending' };

  return { row: matching[0], state: 'rejected' };
}

export function formatConnectionError(err: unknown): string {
  if (err instanceof Error && err.message) return err.message;
  if (err && typeof err === 'object' && 'message' in err && typeof err.message === 'string') {
    return err.message;
  }
  return 'Could not update connection right now. Please try again.';
}

export async function sendConnectionRequest(requesterId: string, addresseeId: string) {
  if (!requesterId || !addresseeId || requesterId === addresseeId) {
    throw new Error('Cannot send a connection request to yourself.');
  }

  const supabase = getSupabaseClient();
  const { data: existingRows, error: lookupError } = await supabase
    .from('connections')
    .select('*')
    .or(
      `and(requester_id.eq.${requesterId},addressee_id.eq.${addresseeId}),and(requester_id.eq.${addresseeId},addressee_id.eq.${requesterId})`
    );

  if (lookupError) throw lookupError;

  const rows = (existingRows ?? []) as Connection[];
  const accepted = rows.find((r) => r.status === 'accepted');
  if (accepted) return accepted;

  const outgoingPending = rows.find(
    (r) => r.requester_id === requesterId && r.status === 'pending'
  );
  if (outgoingPending) return outgoingPending;

  // If the other person already requested us, accept their request immediately.
  const incomingPending = rows.find(
    (r) => r.requester_id === addresseeId && r.addressee_id === requesterId && r.status === 'pending'
  );
  if (incomingPending) {
    return respondConnectionRequest(incomingPending.id, 'accepted');
  }

  // Clear previously declined rows before inserting a fresh pending request so notifications trigger.
  const rejectedRows = rows.filter((r) => r.status === 'rejected');
  if (rejectedRows.length > 0) {
    const { error: deleteError } = await supabase
      .from('connections')
      .delete()
      .in(
        'id',
        rejectedRows.map((r) => r.id)
      );
    if (deleteError) throw deleteError;
  }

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
