import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { BrandLogo } from '../components/ui/BrandLogo';
import { Button, Card } from '../components/ui/primitives';

function FullScreenSpinner({ message = 'Loading oneUPONzero...' }: { message?: string }) {
  return (
    <main className="min-h-screen flex items-center justify-center observatory-backdrop text-[var(--ink-primary)] px-4">
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="relative flex items-center justify-center">
          <div className="w-12 h-12 rounded-full border-2 border-[var(--accent)] border-t-transparent animate-spin" />
          <BrandLogo size="sm" className="absolute w-7 h-7" />
        </div>
        <p className="font-mono text-[12px] tracking-wide text-[var(--ink-muted)]">{message}</p>
      </div>
    </main>
  );
}

export function ProtectedRoute({
  children,
  requireOnboarding = true,
}: {
  children: React.ReactNode;
  requireOnboarding?: boolean;
}) {
  const { user, profile, loading, isConfigured, signOut } = useAuth();
  const location = useLocation();

  if (loading) return <FullScreenSpinner />;

  if (!isConfigured) {
    return (
      <main className="min-h-screen flex items-center justify-center observatory-backdrop p-6">
        <Card className="max-w-lg p-8 flex flex-col gap-4">
          <h1 className="font-display text-[22px] font-semibold text-[var(--ink-primary)]">
            Supabase configuration required
          </h1>
          <p className="text-[14px] leading-relaxed text-[var(--ink-muted)]">
            To sign in and access protected oneUPONzero workflows, add{' '}
            <code className="font-mono text-[var(--accent)]">VITE_SUPABASE_URL</code> and{' '}
            <code className="font-mono text-[var(--accent)]">VITE_SUPABASE_ANON_KEY</code> to your{' '}
            <code className="font-mono text-[var(--accent)]">.env</code> file and apply the SQL
            migrations in <code className="font-mono text-[var(--accent)]">supabase/migrations/</code>.
          </p>
        </Card>
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (profile && (profile.account_status === 'suspended' || profile.account_status === 'banned')) {
    return (
      <main className="min-h-screen flex items-center justify-center observatory-backdrop p-6">
        <Card className="max-w-md p-8 flex flex-col items-center gap-4 text-center">
          <span className="w-11 h-11 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-500 flex items-center justify-center">
            <ShieldAlert className="w-5 h-5" />
          </span>
          <h1 className="font-display text-[22px] font-semibold text-red-500">Account restricted</h1>
          <p className="text-[14px] text-[var(--ink-muted)]">
            Your account status is currently{' '}
            <span className="font-semibold text-[var(--ink-primary)]">{profile.account_status}</span>.
            Contact moderation support if you believe this is an error.
          </p>
          <Button variant="secondary" onClick={() => signOut()}>
            Sign out
          </Button>
        </Card>
      </main>
    );
  }

  if (requireOnboarding && profile && !profile.onboarding_completed) {
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
}

export function PublicOnlyRoute({ children }: { children: React.ReactNode }) {
  const { user, profile, loading } = useAuth();
  if (loading) return <FullScreenSpinner />;

  if (user && profile) {
    return <Navigate to={profile.onboarding_completed ? '/discover' : '/onboarding'} replace />;
  }

  return <>{children}</>;
}

export function AdminRoute({ children }: { children: React.ReactNode }) {
  const { profile, loading } = useAuth();
  if (loading) return <FullScreenSpinner />;

  if (!profile || (profile.role !== 'admin' && profile.role !== 'moderator')) {
    return <Navigate to="/discover" replace />;
  }

  return <>{children}</>;
}
