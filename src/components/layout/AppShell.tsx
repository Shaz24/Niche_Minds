import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Bell,
  Compass,
  Menu,
  MessageSquareText,
  Network,
  Search,
  Settings,
  ShieldAlert,
  User,
  UserSearch,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useRealtimeSubscriptions } from '../../hooks/useRealtime';
import { listNotifications } from '../../services/notification.service';
import { getPeopleRecommendations, sendConnectionRequest } from '../../services/people.service';
import { listCommunities } from '../../services/community.service';
import { Button, UserAvatar } from '../ui/primitives';

interface AppShellProps {
  rightSidebarExtras?: React.ReactNode;
  activeDiscussionId?: string;
  children: React.ReactNode;
}

export function AppShell({
  rightSidebarExtras,
  activeDiscussionId,
  children,
}: AppShellProps) {
  const { profile, user, isConfigured } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useRealtimeSubscriptions(user?.id, activeDiscussionId);

  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications', user?.id],
    queryFn: () => listNotifications(user!.id),
    enabled: Boolean(user?.id && isConfigured),
  });

  const { data: recommendedPeople = [] } = useQuery({
    queryKey: ['people-recommendations', user?.id],
    queryFn: () => getPeopleRecommendations(user!.id, 4),
    enabled: Boolean(user?.id && isConfigured),
  });

  const { data: communities = [] } = useQuery({
    queryKey: ['communities', user?.id],
    queryFn: () => listCommunities(user?.id),
    enabled: Boolean(isConfigured),
  });

  const connectMutation = useMutation({
    mutationFn: (targetId: string) => sendConnectionRequest(user!.id, targetId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['connections', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['people-recommendations', user?.id] });
    },
  });

  const unreadCount = notifications.filter((n) => !n.is_read).length;
  const isStaff = profile?.role === 'admin' || profile?.role === 'moderator';
  const profileUrl = profile?.username ? `/profile/${profile.username}` : '/settings';

  const primaryNav = [
    { to: '/discover', label: 'Discover', icon: Compass },
    { to: '/communities', label: 'Communities', icon: Users },
    { to: '/discussions', label: 'Discussions', icon: MessageSquareText },
    { to: '/people', label: 'People', icon: UserSearch },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
    { to: profileUrl, label: 'Profile', icon: User },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  const mobileNav = [
    { to: '/discover', label: 'Discover', icon: Compass },
    { to: '/communities', label: 'Groups', icon: Users },
    { to: '/discussions', label: 'Discuss', icon: MessageSquareText },
    { to: '/people', label: 'People', icon: UserSearch },
    { to: profileUrl, label: 'Profile', icon: User },
  ];

  const navContent = (
    <div className="flex flex-col gap-gutter-lg h-full justify-between">
      <div className="flex flex-col gap-gutter-lg">
        <Link
          to="/discover"
          onClick={() => setDrawerOpen(false)}
          className="flex items-center gap-gutter-sm px-3 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-primary-container border border-primary/50 text-secondary">
            <Network className="w-5 h-5" />
          </span>
          <span className="font-headline text-title-lg text-on-surface">Niche Minds</span>
        </Link>

        <nav aria-label="Main navigation" className="flex flex-col gap-1">
          {primaryNav.map((item) => {
            const IconComp = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setDrawerOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-full font-label text-label-lg transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isActive
                      ? 'bg-primary-container text-on-primary-container border border-primary/40'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high border border-transparent'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <IconComp className="w-5 h-5" />
                  <span>{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-primary text-on-primary font-label text-label-sm tabular-nums">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}

          <NavLink
            to="/search"
            onClick={() => setDrawerOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-full font-label text-label-lg transition-colors duration-state-change ${
                isActive
                  ? 'bg-primary-container text-on-primary-container border border-primary/40'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high border border-transparent'
              }`
            }
          >
            <Search className="w-5 h-5" />
            <span>Search</span>
          </NavLink>

          {isStaff && (
            <NavLink
              to="/admin"
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-full font-label text-label-lg transition-colors duration-state-change ${
                  isActive
                    ? 'bg-primary-container text-on-primary-container border border-primary/40'
                    : 'text-secondary hover:bg-surface-container-high border border-transparent'
                }`
              }
            >
              <ShieldAlert className="w-5 h-5" />
              <span>Admin Moderation</span>
            </NavLink>
          )}
        </nav>
      </div>

      {profile && (
        <Link
          to={profileUrl}
          onClick={() => setDrawerOpen(false)}
          className="pt-4 border-t border-outline-variant/50 flex items-center gap-3 px-2 hover:opacity-90 transition-opacity"
        >
          <UserAvatar src={profile.avatar_url} name={profile.full_name} size="md" />
          <div className="min-w-0">
            <p className="font-label text-label-lg text-on-surface truncate">{profile.full_name}</p>
            <p className="font-body text-body-sm text-on-surface-variant truncate">
              @{profile.username}
            </p>
          </div>
        </Link>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col lg:block pb-20 md:pb-0 relative overflow-x-hidden">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/4 w-[520px] h-[520px] rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute top-1/3 right-1/6 w-[420px] h-[420px] rounded-full bg-tertiary/10 blur-[120px]" />
      </div>

      {/* Tablet & Mobile Top Bar (< lg) */}
      <header className="lg:hidden sticky top-0 z-30 bg-surface/85 backdrop-blur-xl border-b border-outline-variant/60 px-gutter-md h-14 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={() => setDrawerOpen(true)}
            className="hidden md:inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container border border-outline-variant text-on-surface"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link to="/discover" className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary-container border border-primary/50 text-secondary">
              <Network className="w-4 h-4" />
            </span>
            <span className="font-headline text-title-md text-on-surface">Niche Minds</span>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Global search"
            onClick={() => navigate('/search')}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Notifications"
            onClick={() => navigate('/notifications')}
            className="relative inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 px-1.5 min-w-[18px] h-[18px] rounded-full bg-primary text-on-primary font-label text-label-sm flex items-center justify-center tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>
          {profile && (
            <Link to={profileUrl} aria-label="Open profile">
              <UserAvatar src={profile.avatar_url} name={profile.full_name} size="sm" />
            </Link>
          )}
        </div>
      </header>

      {/* Tablet Collapsible Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-surface/80 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-surface-container-low border-r border-outline-variant p-6 h-full overflow-y-auto">
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setDrawerOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant"
            >
              <X className="w-4 h-4" />
            </button>
            {navContent}
          </aside>
        </div>
      )}

      {/* 3-Column Desktop / 2-Column Tablet Shell */}
      <div className="relative z-10 min-h-screen max-w-[1360px] mx-auto grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_280px] lg:grid-cols-[240px_minmax(0,1fr)_300px] gap-gutter-lg px-gutter-md lg:px-gutter-lg">
        <aside className="hidden lg:flex min-h-screen sticky top-0 max-h-screen py-6 flex-col border-r border-outline-variant/50 pr-gutter-md">
          {navContent}
        </aside>

        <main className="py-5 lg:py-6 flex flex-col gap-gutter-lg min-w-0">{children}</main>

        <aside className="hidden md:flex min-h-screen py-6 flex-col gap-gutter-lg border-l border-outline-variant/50 pl-gutter-md">
          {rightSidebarExtras}

          <section className="rounded-md bg-surface-container/80 backdrop-blur-xl border border-outline-variant p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-title-md text-on-surface">Suggested connections</h2>
              <Link to="/people" className="font-label text-label-md text-secondary hover:underline">
                See all
              </Link>
            </div>
            {recommendedPeople.length === 0 ? (
              <p className="font-body text-body-sm text-on-surface-variant">
                Add interests to discover peers matched by curiosity.
              </p>
            ) : (
              <div className="flex flex-col gap-4">
                {recommendedPeople.slice(0, 3).map((person) => (
                  <div key={person.id} className="flex items-start justify-between gap-3">
                    <Link to={`/profile/${person.username}`} className="flex items-start gap-3 min-w-0">
                      <UserAvatar src={person.avatar_url} name={person.full_name} size="sm" />
                      <div className="min-w-0">
                        <p className="font-label text-label-lg text-on-surface truncate">
                          {person.full_name}
                        </p>
                        <p className="font-body text-body-sm text-on-surface-variant">
                          {person.match_percentage}% match • {person.shared_interests_count} shared
                        </p>
                      </div>
                    </Link>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={connectMutation.isPending}
                      onClick={() => connectMutation.mutate(person.id)}
                      className="px-3 py-1 text-label-sm shrink-0"
                    >
                      Connect
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-md bg-surface-container/80 backdrop-blur-xl border border-outline-variant p-5 flex flex-col gap-3">
            <h2 className="font-headline text-title-md text-on-surface">Active communities</h2>
            <div className="flex flex-col gap-3">
              {communities.slice(0, 4).map((c) => (
                <Link
                  key={c.id}
                  to={`/communities/${c.id}`}
                  className="flex items-center justify-between gap-2 hover:text-secondary transition-colors"
                >
                  <span className="font-body text-body-md text-on-surface truncate">{c.name}</span>
                  <span className="font-label text-label-sm text-secondary tabular-nums shrink-0">
                    {c.member_count} members
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </aside>
      </div>

      {/* Mobile Bottom Navigation (< md) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-surface-container-low/90 backdrop-blur-xl border-t border-outline-variant px-2 grid grid-cols-5 items-center"
      >
        {mobileNav.map((item) => {
          const IconComp = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 transition-colors duration-state-change ${
                  isActive ? 'text-secondary' : 'text-on-surface-variant hover:text-on-surface'
                }`
              }
            >
              <IconComp className="w-5 h-5" />
              <span className="font-label text-label-sm">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
