import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Network } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/primitives';

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { user, isConfigured } = useAuth();

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/4 w-[520px] h-[520px] rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute top-1/3 right-1/6 w-[420px] h-[420px] rounded-full bg-tertiary/10 blur-[120px]" />
      </div>

      {!isConfigured && (
        <div className="relative z-40 bg-primary-container/90 border-b border-primary/50 px-gutter-md py-2 text-center font-body text-body-sm text-on-primary-container">
          Supabase environment variables are not configured yet. Add{' '}
          <code className="font-mono text-secondary">VITE_SUPABASE_URL</code> and{' '}
          <code className="font-mono text-secondary">VITE_SUPABASE_ANON_KEY</code> to{' '}
          <code className="font-mono text-secondary">.env</code> and run{' '}
          <code className="font-mono text-secondary">supabase/migrations</code> to enable live auth &amp; database.
        </div>
      )}

      <header className="sticky top-0 z-30 border-b border-outline-variant/60 bg-surface/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
          <Link
            to="/"
            className="flex items-center gap-gutter-sm shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-full"
          >
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-primary-container border border-primary/50 text-secondary">
              <Network className="w-5 h-5" />
            </span>
            <span className="font-headline text-title-lg text-on-surface tracking-tight">
              Niche Minds
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-gutter-lg">
            <NavLink
              to="/communities"
              className={({ isActive }) =>
                `font-label text-label-lg transition-colors duration-state-change ${
                  isActive ? 'text-secondary' : 'text-on-surface-variant hover:text-on-surface'
                }`
              }
            >
              Communities
            </NavLink>
            <NavLink
              to="/how-it-works"
              className={({ isActive }) =>
                `font-label text-label-lg transition-colors duration-state-change ${
                  isActive ? 'text-secondary' : 'text-on-surface-variant hover:text-on-surface'
                }`
              }
            >
              How it works
            </NavLink>
            <NavLink
              to="/about"
              className={({ isActive }) =>
                `font-label text-label-lg transition-colors duration-state-change ${
                  isActive ? 'text-secondary' : 'text-on-surface-variant hover:text-on-surface'
                }`
              }
            >
              About
            </NavLink>
          </nav>

          <div className="flex items-center gap-gutter-xs shrink-0">
            {user ? (
              <Link to="/discover">
                <Button size="sm">Open Discover</Button>
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3 py-2 rounded-full font-label text-label-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors duration-state-change"
                >
                  Log in
                </Link>
                <Link to="/signup">
                  <Button>Find your people</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1">{children}</main>

      <footer className="relative z-10 border-t border-outline-variant/60 bg-surface-container-low/80">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-8 flex flex-wrap items-center justify-between gap-4">
          <p className="font-body text-body-sm text-on-surface-variant">
            © 2026 Niche Minds • Find your kind of curious.
          </p>
          <div className="flex flex-wrap items-center gap-gutter-lg">
            <Link
              to="/about"
              className="font-label text-label-md text-on-surface-variant hover:text-on-surface"
            >
              About
            </Link>
            <Link
              to="/how-it-works"
              className="font-label text-label-md text-on-surface-variant hover:text-on-surface"
            >
              How it works
            </Link>
            <Link
              to="/help"
              className="font-label text-label-md text-on-surface-variant hover:text-on-surface"
            >
              Help &amp; FAQ
            </Link>
            <Link
              to="/privacy"
              className="font-label text-label-md text-on-surface-variant hover:text-on-surface"
            >
              Privacy &amp; Terms
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
