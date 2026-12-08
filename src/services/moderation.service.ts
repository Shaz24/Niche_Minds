import { getSupabaseClient } from '../integrations/supabase/client';
import {
  AccountStatus,
  BlockedUserEntry,
  Profile,
  ReportCategory,
  ReportItem,
  ReportStatus,
  ReportTargetType,
} from '../types/database';
import { sanitizeUserText } from '../lib/utils';

export async function submitReport(payload: {
  reporter_id: string;
  target_type: ReportTargetType;
  target_id: string;
  category: ReportCategory;
  reason: string;
}) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('reports')
    .insert({
      ...payload,
      reason: sanitizeUserText(payload.reason),
    })
    .select('*')
    .single();
  if (error) throw error;
  return data as ReportItem;
}

export async function listMyReports(userId: string): Promise<ReportItem[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('reports')
    .select('*')
    .eq('reporter_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as ReportItem[];
}

export async function listAllReports(): Promise<ReportItem[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('reports')
    .select('*, reporter:profiles!reports_reporter_id_fkey(id, username, full_name)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as ReportItem[];
}

export async function updateReportStatus(params: {
  reportId: string;
  status: ReportStatus;
  reviewedBy: string;
  resolutionNote?: string;
  removeTarget?: { type: ReportTargetType; id: string };
}) {
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from('reports')
    .update({
      status: params.status,
      reviewed_by: params.reviewedBy,
      resolution_note: sanitizeUserText(params.resolutionNote ?? ''),
    })
    .eq('id', params.reportId);

  if (error) throw error;

  if (params.removeTarget?.type === 'discussion') {
    await supabase
      .from('discussions')
      .update({ is_removed: true })
      .eq('id', params.removeTarget.id);
  } else if (params.removeTarget?.type === 'comment') {
    await supabase
      .from('discussion_comments')
      .update({ is_removed: true })
      .eq('id', params.removeTarget.id);
  }
}

export async function listBlockedUsers(userId: string): Promise<BlockedUserEntry[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('blocked_users')
    .select('*, blocked_profile:profiles!blocked_users_blocked_id_fkey(id, username, full_name, avatar_url, city)')
    .eq('blocker_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as BlockedUserEntry[];
}

export async function blockUser(blockerId: string, blockedId: string) {
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from('blocked_users')
    .insert({ blocker_id: blockerId, blocked_id: blockedId });
  if (error) throw error;
}

export async function unblockUser(blockerId: string, blockedId: string) {
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from('blocked_users')
    .delete()
    .eq('blocker_id', blockerId)
    .eq('blocked_id', blockedId);
  if (error) throw error;
}

export async function listUsersForAdmin(): Promise<Profile[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) throw error;
  return (data ?? []) as Profile[];
}

export async function updateUserModerationStatus(userId: string, accountStatus: AccountStatus) {
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from('profiles')
    .update({ account_status: accountStatus })
    .eq('id', userId);
  if (error) throw error;
}
