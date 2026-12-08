// Supabase Edge Function: moderate-report
// Verifies moderator/admin role via caller JWT, updates report status, and optionally removes flagged content or suspends/bans user.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    const {
      data: { user },
      error: authError,
    } = await userClient.auth.getUser();

    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: callerProfile } = await adminClient
      .from('profiles')
      .select('role, account_status')
      .eq('id', user.id)
      .single();

    if (!callerProfile || !['admin', 'moderator'].includes(callerProfile.role) || callerProfile.account_status !== 'active') {
      return new Response(JSON.stringify({ error: 'Forbidden: moderator or admin role required' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { reportId, status, resolutionNote, removeTarget, suspendUserId } = await req.json();

    const { error: reportErr } = await adminClient
      .from('reports')
      .update({
        status,
        resolution_note: resolutionNote ?? '',
        reviewed_by: user.id,
      })
      .eq('id', reportId);

    if (reportErr) throw reportErr;

    if (removeTarget?.type === 'discussion' && removeTarget?.id) {
      await adminClient.from('discussions').update({ is_removed: true }).eq('id', removeTarget.id);
    } else if (removeTarget?.type === 'comment' && removeTarget?.id) {
      await adminClient.from('discussion_comments').update({ is_removed: true }).eq('id', removeTarget.id);
    }

    if (suspendUserId && callerProfile.role === 'admin') {
      await adminClient.from('profiles').update({ account_status: 'suspended' }).eq('id', suspendUserId);
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : 'Unexpected error' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
