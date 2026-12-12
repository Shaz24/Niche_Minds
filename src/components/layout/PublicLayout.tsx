import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { BrandLogo } from '../ui/BrandLogo';
import { Button } from '../ui/primitives';
import { ThemeToggle } from '../ui/ThemeToggle';

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { user, isConfigured } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)] relative overflow-x-hidden">
      {!isConfigured && (
        <div className="relative z-40 bg-[var(--accent-soft)] border-b border-[var(--accent)]/25 px-4 py-2 text-center font-mono text-[12px] text-[var(--ink-primary)]">
          Supabase not configured — add <code className="text-[var(--accent)]">VITE_SUPABASE_URL</code> &amp;{' '}
          <code className="text-[var(--accent)]">VITE_SUPABASE_ANON_KEY</code> to{' '}
          <code className="text-[var(--accent)]">.env</code>.
        </div>
      )}

      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/88 backdrop-blur-xl">
        <div className="max-w-[1200px] mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl"
          >
            <BrandLogo size="sm" />
            <span className="font-display font-semibold text-[17px] tracking-tight text-[var(--ink-primary)]">
              oneUPONzero
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
            <NavLink
              to="/communities"
              className={({ isActive }) =>
                `text-[13.5px] font-medium transition-colors ${
                  isActive
                    ? 'text-[var(--accent)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`
              }
            >
              Communities
            </NavLink>
            <NavLink
              to="/about"
              className={({ isActive }) =>
                `text-[13.5px] font-medium transition-colors ${
                  isActive
                    ? 'text-[var(--accent)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`
              }
            >
              About
            </NavLink>
            <NavLink
              to="/how-it-works"
              className={({ isActive }) =>
                `text-[13.5px] font-medium transition-colors ${
                  isActive
                    ? 'text-[var(--accent)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`
              }
            >
              How it works
            </NavLink>
            <NavLink
              to="/help"
              className={({ isActive }) =>
                `text-[13.5px] font-medium transition-colors ${
                  isActive
                    ? 'text-[var(--accent)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`
              }
            >
              FAQ
            </NavLink>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle compact />
            {user ? (
              <Link to="/discover">
                <Button size="sm">Open Discover</Button>
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3 py-1.5 rounded-xl text-[13px] font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors"
                >
                  Log in
                </Link>
                <Link to="/signup">
                  <Button size="sm">Join free</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1">{children}</main>

      <footer className="relative z-10 border-t border-[var(--border-hairline)] bg-[var(--bg-card)]">
        <div className="max-w-[1200px] mx-auto px-4 lg:px-6 py-8 flex flex-wrap items-center justify-between gap-4">
          <p className="font-mono text-[12px] text-[var(--ink-muted)]">
            © 2026 oneUPONzero • Find your kind of curious.
          </p>
          <div className="flex flex-wrap items-center gap-6 text-[13px] text-[var(--ink-muted)]">
            <Link to="/about" className="hover:text-[var(--ink-primary)]">
              About
            </Link>
            <Link to="/how-it-works" className="hover:text-[var(--ink-primary)]">
              How it works
            </Link>
            <Link to="/help" className="hover:text-[var(--ink-primary)]">
              Help &amp; FAQ
            </Link>
            <Link to="/privacy" className="hover:text-[var(--ink-primary)]">
              Privacy &amp; Terms
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
