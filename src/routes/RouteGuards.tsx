import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button, Card } from '../components/ui/primitives';

function FullScreenSpinner({ message = 'Loading oneUPONzero...' }: { message?: string }) {
  return (
    <main className="min-h-screen flex items-center justify-center bg-surface text-on-surface">
      <div className="flex flex-col items-center gap-3">
        <div className="w-9 h-9 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        <p className="font-body text-body-md text-on-surface-variant">{message}</p>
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
      <main className="min-h-screen flex items-center justify-center p-6">
        <Card className="max-w-lg p-8 flex flex-col gap-4">
          <h1 className="font-headline text-headline-md text-on-surface">
            Supabase configuration required
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            To sign in and access protected oneUPONzero workflows, add{' '}
            <code className="font-mono text-secondary">VITE_SUPABASE_URL</code> and{' '}
            <code className="font-mono text-secondary">VITE_SUPABASE_ANON_KEY</code> to your{' '}
            <code className="font-mono text-secondary">.env</code> file and apply the SQL migrations in{' '}
            <code className="font-mono text-secondary">supabase/migrations/</code>.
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
      <main className="min-h-screen flex items-center justify-center p-6">
        <Card className="max-w-md p-8 flex flex-col gap-4 text-center">
          <h1 className="font-headline text-headline-md text-error">Account restricted</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Your account status is currently <span className="text-on-surface">{profile.account_status}</span>.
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
