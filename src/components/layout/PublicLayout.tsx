import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Network } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/primitives';
import { ThemeToggle } from '../ui/ThemeToggle';

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { user, isConfigured } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-[#070A12] text-white relative overflow-x-hidden atmos-grid-bg">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-48 left-1/2 -translate-x-1/2 w-[900px] h-[480px] rounded-full bg-[#3156C4]/22 blur-[140px]" />
        <div className="absolute top-[35%] -right-32 w-[480px] h-[480px] rounded-full bg-[#65C9FF]/10 blur-[140px]" />
      </div>

      {!isConfigured && (
        <div className="relative z-40 bg-[#0F1A38]/95 border-b border-[#7DA0FF]/40 px-gutter-md py-2 text-center font-mono text-[12px] text-[#DCE6FF]">
          Supabase not configured — add{' '}
          <code className="text-[#65C9FF]">VITE_SUPABASE_URL</code> &amp;{' '}
          <code className="text-[#65C9FF]">VITE_SUPABASE_ANON_KEY</code> to{' '}
          <code className="text-[#65C9FF]">.env</code>.
        </div>
      )}

      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#070A12]/80 backdrop-blur-xl">
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-full"
            >
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#0F1A38] border border-[#7DA0FF]/40 text-[#7DA0FF]">
                <Network className="w-4 h-4" />
              </span>
              <span className="font-display font-semibold text-title-md text-white tracking-tight">
                oneUPONzero
              </span>
            </Link>

            <span className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 font-mono text-[11px] text-[#9AAAC2]">
              <span className="w-2 h-2 rounded-full bg-[#2FC941] animate-pulse" />
              <span>System active</span>
            </span>
          </div>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
            <NavLink
              to="/communities"
              className={({ isActive }) =>
                `font-label text-label-md transition-colors ${
                  isActive ? 'text-[#7DA0FF]' : 'text-[#9AAAC2] hover:text-white'
                }`
              }
            >
              Communities
            </NavLink>
            <NavLink
              to="/how-it-works"
              className={({ isActive }) =>
                `font-label text-label-md transition-colors ${
                  isActive ? 'text-[#7DA0FF]' : 'text-[#9AAAC2] hover:text-white'
                }`
              }
            >
              How it works
            </NavLink>
            <NavLink
              to="/about"
              className={({ isActive }) =>
                `font-label text-label-md transition-colors ${
                  isActive ? 'text-[#7DA0FF]' : 'text-[#9AAAC2] hover:text-white'
                }`
              }
            >
              About
            </NavLink>
            <NavLink
              to="/help"
              className={({ isActive }) =>
                `font-label text-label-md transition-colors ${
                  isActive ? 'text-[#7DA0FF]' : 'text-[#9AAAC2] hover:text-white'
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
                  className="px-3 py-2 rounded-full font-label text-label-md text-[#9AAAC2] hover:text-white transition-colors"
                >
                  Log in
                </Link>
                <Link to="/signup">
                  <Button size="sm">Find your people</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1">{children}</main>

      <footer className="relative z-10 border-t border-white/10 bg-[#05070D]">
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-10 flex flex-wrap items-center justify-between gap-4">
          <p className="font-mono text-[11px] text-[#9AAAC2]">
            © 2026 oneUPONzero • Find your kind of curious.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <Link to="/about" className="font-body text-body-sm text-[#9AAAC2] hover:text-white">
              About
            </Link>
            <Link
              to="/how-it-works"
              className="font-body text-body-sm text-[#9AAAC2] hover:text-white"
            >
              How it works
            </Link>
            <Link to="/help" className="font-body text-body-sm text-[#9AAAC2] hover:text-white">
              Help &amp; FAQ
            </Link>
            <Link to="/privacy" className="font-body text-body-sm text-[#9AAAC2] hover:text-white">
              Privacy &amp; Terms
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
