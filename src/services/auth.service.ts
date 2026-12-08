import { getSupabaseClient } from '../integrations/supabase/client';

export async function checkUsernameAvailable(username: string): Promise<boolean> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('profiles')
    .select('id')
    .ilike('username', username.trim())
    .maybeSingle();

  if (error) throw error;
  return !data;
}

export async function signUpWithEmail(params: {
  email: string;
  password: string;
  fullName: string;
  username: string;
}) {
  const supabase = getSupabaseClient();
  const available = await checkUsernameAvailable(params.username);
  if (!available) {
    throw new Error('That username is already taken. Please choose another.');
  }

  const { data, error } = await supabase.auth.signUp({
    email: params.email.trim(),
    password: params.password,
    options: {
      data: {
        full_name: params.fullName.trim(),
        username: params.username.trim().toLowerCase(),
      },
    },
  });

  if (error) throw error;
  return data;
}

export async function signInWithEmail(params: { email: string; password: string }) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: params.email.trim(),
    password: params.password,
  });
  if (error) throw error;
  return data;
}

export async function signInWithGoogle() {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/discover`,
    },
  });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const supabase = getSupabaseClient();
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function sendPasswordReset(email: string) {
  const supabase = getSupabaseClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `${window.location.origin}/reset-password`,
  });
  if (error) throw error;
}

export async function updatePassword(newPassword: string) {
  const supabase = getSupabaseClient();
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw error;
}
