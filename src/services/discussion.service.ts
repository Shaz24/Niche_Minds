import { getSupabaseClient } from '../integrations/supabase/client';
import { Discussion, DiscussionComment } from '../types/database';
import { sanitizeUserText } from '../lib/utils';

export async function listDiscussions(params: {
  communityId?: string;
  channel?: string;
  sort?: 'latest' | 'popular';
  search?: string;
  userId?: string;
  limit?: number;
  offset?: number;
}): Promise<Discussion[]> {
  const supabase = getSupabaseClient();
  let query = supabase
    .from('discussions')
    .select(
      '*, author:profiles!discussions_author_id_fkey(id, username, full_name, avatar_url, city), community:communities(id, slug, name, category)'
    )
    .eq('is_removed', false);

  if (params.communityId) {
    query = query.eq('community_id', params.communityId);
  }
  if (params.channel && params.channel !== 'all') {
    query = query.eq('channel', params.channel);
  }
  if (params.search?.trim()) {
    query = query.textSearch('search_vector', params.search.trim(), { type: 'websearch' });
  }

  if (params.sort === 'popular') {
    query = query
      .order('reaction_count', { ascending: false })
      .order('comment_count', { ascending: false })
      .order('created_at', { ascending: false });
  } else {
    query = query.order('created_at', { ascending: false });
  }

  const limit = params.limit ?? 20;
  const offset = params.offset ?? 0;
  query = query.range(offset, offset + limit - 1);

  const { data, error } = await query;
  if (error) throw error;
  const items = (data ?? []) as Discussion[];

  if (!params.userId || items.length === 0) return items;

  const { data: reactions } = await supabase
    .from('discussion_reactions')
    .select('discussion_id')
    .eq('user_id', params.userId)
    .in(
      'discussion_id',
      items.map((d) => d.id)
    );

  const reactedIds = new Set((reactions ?? []).map((r) => r.discussion_id));
  return items.map((d) => ({ ...d, has_reacted: reactedIds.has(d.id) }));
}

export async function getDiscussionById(
  discussionId: string,
  userId?: string
): Promise<Discussion | null> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('discussions')
    .select(
      '*, author:profiles!discussions_author_id_fkey(id, username, full_name, avatar_url, city), community:communities(id, slug, name, category)'
    )
    .eq('id', discussionId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  let has_reacted = false;
  if (userId) {
    const { data: reaction } = await supabase
      .from('discussion_reactions')
      .select('discussion_id')
      .eq('discussion_id', discussionId)
      .eq('user_id', userId)
      .maybeSingle();
    has_reacted = Boolean(reaction);
  }

  return { ...(data as Discussion), has_reacted };
}

export async function createDiscussion(payload: {
  community_id: string;
  author_id: string;
  channel: string;
  title: string;
  content: string;
  tags: string[];
}): Promise<Discussion> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('discussions')
    .insert({
      ...payload,
      title: sanitizeUserText(payload.title),
      content: sanitizeUserText(payload.content),
    })
    .select('*')
    .single();
  if (error) throw error;
  return data as Discussion;
}

export async function updateDiscussion(
  discussionId: string,
  payload: { title: string; content: string }
): Promise<Discussion> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('discussions')
    .update({
      title: sanitizeUserText(payload.title),
      content: sanitizeUserText(payload.content),
    })
    .eq('id', discussionId)
    .select('*')
    .single();
  if (error) throw error;
  return data as Discussion;
}

export async function deleteDiscussion(discussionId: string) {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from('discussions').delete().eq('id', discussionId);
  if (error) throw error;
}

export async function toggleDiscussionReaction(
  discussionId: string,
  userId: string,
  currentlyReacted: boolean
) {
  const supabase = getSupabaseClient();
  if (currentlyReacted) {
    const { error } = await supabase
      .from('discussion_reactions')
      .delete()
      .eq('discussion_id', discussionId)
      .eq('user_id', userId);
    if (error) throw error;
  } else {
    const { error } = await supabase
      .from('discussion_reactions')
      .insert({ discussion_id: discussionId, user_id: userId });
    if (error) throw error;
  }
}

export async function listComments(
  discussionId: string,
  userId?: string
): Promise<DiscussionComment[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('discussion_comments')
    .select('*, author:profiles!discussion_comments_author_id_fkey(id, username, full_name, avatar_url)')
    .eq('discussion_id', discussionId)
    .eq('is_removed', false)
    .order('created_at', { ascending: true });

  if (error) throw error;
  const comments = (data ?? []) as DiscussionComment[];

  if (!userId || comments.length === 0) return comments;

  const { data: reactions } = await supabase
    .from('comment_reactions')
    .select('comment_id')
    .eq('user_id', userId)
    .in(
      'comment_id',
      comments.map((c) => c.id)
    );

  const reactedIds = new Set((reactions ?? []).map((r) => r.comment_id));
  return comments.map((c) => ({ ...c, has_reacted: reactedIds.has(c.id) }));
}

export async function createComment(payload: {
  discussion_id: string;
  author_id: string;
  parent_id: string | null;
  depth: number;
  content: string;
}): Promise<DiscussionComment> {
  const supabase = getSupabaseClient();
  const clampedDepth = Math.min(3, Math.max(0, payload.depth));
  const { data, error } = await supabase
    .from('discussion_comments')
    .insert({
      ...payload,
      depth: clampedDepth,
      content: sanitizeUserText(payload.content),
    })
    .select('*')
    .single();
  if (error) throw error;
  return data as DiscussionComment;
}

export async function toggleCommentReaction(
  commentId: string,
  userId: string,
  currentlyReacted: boolean
) {
  const supabase = getSupabaseClient();
  if (currentlyReacted) {
    const { error } = await supabase
      .from('comment_reactions')
      .delete()
      .eq('comment_id', commentId)
      .eq('user_id', userId);
    if (error) throw error;
  } else {
    const { error } = await supabase
      .from('comment_reactions')
      .insert({ comment_id: commentId, user_id: userId });
    if (error) throw error;
  }
}
