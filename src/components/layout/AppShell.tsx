import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion, useReducedMotion } from 'motion/react';
import {
  Bell,
  Compass,
  Menu,
  MessageSquareText,
  Search,
  Settings,
  ShieldAlert,
  User,
  UserSearch,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useNotificationPopup } from '../../contexts/NotificationPopupContext';
import { useRealtimeSubscriptions } from '../../hooks/useRealtime';
import { listNotifications } from '../../services/notification.service';
import {
  formatConnectionError,
  getConnectionRelation,
  getPeopleRecommendations,
  listConnections,
  respondConnectionRequest,
  sendConnectionRequest,
} from '../../services/people.service';
import { listCommunities } from '../../services/community.service';
import { Badge, Button, Card, UserAvatar } from '../ui/primitives';
import { BrandLogo } from '../ui/BrandLogo';
import { ThemeToggle } from '../ui/ThemeToggle';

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
  const { pushPopup } = useNotificationPopup();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const prefersReduced = useReducedMotion();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useRealtimeSubscriptions(user?.id, activeDiscussionId);

  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications', user?.id],
    queryFn: () => listNotifications(user!.id),
    enabled: Boolean(user?.id && isConfigured),
  });

  const { data: recommendedPeople = [] } = useQuery({
    queryKey: ['people-recommendations', user?.id],
    queryFn: () => getPeopleRecommendations(user!.id, 8),
    enabled: Boolean(user?.id && isConfigured),
  });

  const { data: connections = [] } = useQuery({
    queryKey: ['connections', user?.id],
    queryFn: () => listConnections(user!.id),
    enabled: Boolean(user?.id && isConfigured),
  });

  const { data: communities = [] } = useQuery({
    queryKey: ['communities', user?.id],
    queryFn: () => listCommunities(user?.id),
    enabled: Boolean(isConfigured),
  });

  const [pendingPeerId, setPendingPeerId] = useState<string | null>(null);
  const [sidebarConnectError, setSidebarConnectError] = useState<string | null>(null);

  const connectMutation = useMutation({
    mutationFn: (targetId: string) => sendConnectionRequest(user!.id, targetId),
    onMutate: (targetId) => {
      setPendingPeerId(targetId);
      setSidebarConnectError(null);
    },
    onSuccess: (connection) => {
      queryClient.invalidateQueries({ queryKey: ['connections', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['people-recommendations', user?.id] });
      pushPopup({
        label: connection.status === 'accepted' ? 'CONNECTED' : 'CONNECTION',
        title:
          connection.status === 'accepted'
            ? 'You are now connected!'
            : 'Connection request sent',
        linkPath: connection.status === 'accepted' ? '/people?tab=connected' : '/people?tab=requests',
        tone: 'success',
      });
    },
    onError: (err) => {
      setSidebarConnectError(formatConnectionError(err));
    },
    onSettled: () => {
      setPendingPeerId(null);
    },
  });

  const acceptSidebarMutation = useMutation({
    mutationFn: ({ connectionId }: { connectionId: string; peerId: string }) =>
      respondConnectionRequest(connectionId, 'accepted'),
    onMutate: ({ peerId }) => {
      setPendingPeerId(peerId);
      setSidebarConnectError(null);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['connections', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['notifications', user?.id] });
      pushPopup({
        label: 'CONNECTED',
        title: 'Connection request accepted',
        linkPath: '/people?tab=connected',
        tone: 'success',
      });
    },
    onError: (err) => {
      setSidebarConnectError(formatConnectionError(err));
    },
    onSettled: () => {
      setPendingPeerId(null);
    },
  });

  const suggestedPeers = recommendedPeople
    .filter((person) => getConnectionRelation(connections, user?.id, person.id).state !== 'accepted')
    .slice(0, 3);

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
    { to: '/communities', label: 'Circles', icon: Users },
    { to: '/discussions', label: 'Discuss', icon: MessageSquareText },
    { to: '/people', label: 'People', icon: UserSearch },
    { to: profileUrl, label: 'Profile', icon: User },
  ];

  const navContent = (
    <div className="flex flex-col gap-5 h-full justify-between">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between px-1.5">
          <Link
            to="/discover"
            onClick={() => setDrawerOpen(false)}
            className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl"
          >
            <BrandLogo size="sm" />
            <span className="font-display font-semibold text-[16px] tracking-tight text-[var(--ink-primary)]">
              oneUPONzero
            </span>
          </Link>
          <ThemeToggle compact />
        </div>

        <button
          type="button"
          onClick={() => {
            setDrawerOpen(false);
            navigate('/search');
          }}
          className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] text-[13px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors"
        >
          <span className="inline-flex items-center gap-2">
            <Search className="w-3.5 h-3.5" />
            <span>Search...</span>
          </span>
          <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border-hairline)]">
            /
          </span>
        </button>

        <nav aria-label="Main navigation" className="flex flex-col gap-1">
          {primaryNav.map((item) => {
            const IconComp = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setDrawerOpen(false)}
                className={({ isActive }) =>
                  `group flex items-center justify-between px-3 py-2 rounded-xl text-[13.5px] font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isActive
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3">
                      <IconComp
                        className={`w-4 h-4 ${
                          isActive
                            ? 'text-[var(--accent)]'
                            : 'text-[var(--ink-muted)] group-hover:text-[var(--ink-primary)]'
                        }`}
                      />
                      <span>{item.label}</span>
                    </span>
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-[#3B5BDB] text-white dark:bg-[#7DA0FF] dark:text-[#080B12] keep-white font-mono text-[11px] font-semibold tabular-nums">
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}

          {isStaff && (
            <NavLink
              to="/admin"
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] font-medium transition-all duration-150 mt-2 ${
                  isActive
                    ? 'bg-red-500/12 text-red-500 border border-red-500/25'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
                }`
              }
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Moderation</span>
            </NavLink>
          )}
        </nav>
      </div>

      {profile && (
        <Link
          to={profileUrl}
          onClick={() => setDrawerOpen(false)}
          className="p-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] flex items-center gap-2.5 transition-colors"
        >
          <UserAvatar src={profile.avatar_url} name={profile.full_name} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-semibold text-[var(--ink-primary)] truncate">
              {profile.full_name}
            </p>
            <p className="font-mono text-[11px] text-[var(--ink-muted)] truncate">
              @{profile.username}
            </p>
          </div>
        </Link>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col lg:block pb-20 md:pb-0 bg-[var(--bg-canvas)] text-[var(--ink-primary)] relative overflow-x-hidden">
      {/* Tablet & Mobile Top Bar (< lg) */}
      <header className="lg:hidden sticky top-0 z-30 bg-[var(--bg-canvas)]/90 backdrop-blur-xl border-b border-[var(--border-hairline)] px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={() => setDrawerOpen(true)}
            className="hidden md:inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] text-[var(--ink-primary)]"
          >
            <Menu className="w-4 h-4" />
          </button>
          <Link to="/discover" className="flex items-center gap-2">
            <BrandLogo size="sm" />
            <span className="font-display font-semibold text-[15px] text-[var(--ink-primary)]">
              oneUPONzero
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle compact />
          <button
            type="button"
            aria-label="Global search"
            onClick={() => navigate('/search')}
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Notifications"
            onClick={() => navigate('/notifications')}
            className="relative inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 px-1.5 min-w-[18px] h-[18px] rounded-full bg-[#3B5BDB] text-white dark:bg-[#7DA0FF] dark:text-[#080B12] keep-white font-mono text-[10px] font-semibold flex items-center justify-center tabular-nums">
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
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-[var(--bg-canvas)] border-r border-[var(--border-hairline)] p-5 h-full overflow-y-auto">
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setDrawerOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-xl bg-[var(--bg-elevated)] flex items-center justify-center text-[var(--ink-muted)]"
            >
              <X className="w-4 h-4" />
            </button>
            {navContent}
          </aside>
        </div>
      )}

      {/* 3-Column Editorial Workspace */}
      <div className="min-h-screen max-w-[1360px] mx-auto grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_288px] lg:grid-cols-[236px_minmax(0,1fr)_296px] gap-6 px-4 lg:px-6">
        <aside className="hidden lg:flex min-h-screen sticky top-0 max-h-screen py-5 flex-col border-r border-[var(--border-hairline)] pr-5">
          {navContent}
        </aside>

        <main className="py-5 lg:py-6 flex flex-col gap-6 min-w-0">
          {prefersReduced ? (
            children
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col gap-6"
            >
              {children}
            </motion.div>
          )}
        </main>

        <aside className="hidden md:flex min-h-screen py-5 lg:py-6 flex-col gap-5 border-l border-[var(--border-hairline)] pl-5">
          {rightSidebarExtras}

          <Card className="p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[13px] font-semibold text-[var(--ink-primary)]">
                Suggested connections
              </h2>
              <Link
                to="/people"
                className="text-[12px] font-medium text-[var(--accent)] hover:underline"
              >
                See all
              </Link>
            </div>
            {sidebarConnectError && (
              <p className="text-[12px] text-red-500 bg-red-500/10 border border-red-500/25 rounded-lg px-2.5 py-1.5">
                {sidebarConnectError}
              </p>
            )}
            {suggestedPeers.length === 0 ? (
              <p className="text-[13px] text-[var(--ink-muted)]">
                {recommendedPeople.length === 0
                  ? 'Add interests in Settings to unlock peer recommendations.'
                  : 'Connected with your top matches.'}
              </p>
            ) : (
              <div className="divide-y divide-[var(--border-hairline)]">
                {suggestedPeers.map((person) => {
                  const relation = getConnectionRelation(connections, user?.id, person.id);
                  const isBusy = pendingPeerId === person.id;
                  return (
                    <div
                      key={person.id}
                      className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2.5"
                    >
                      <Link
                        to={`/profile/${person.username}`}
                        className="flex items-center gap-2.5 min-w-0"
                      >
                        <UserAvatar src={person.avatar_url} name={person.full_name} size="sm" />
                        <div className="min-w-0">
                          <p className="text-[13px] font-medium text-[var(--ink-primary)] truncate">
                            {person.full_name}
                          </p>
                          <p className="font-mono text-[11px] text-[var(--ink-muted)]">
                            <span className="text-[var(--accent)] font-semibold">
                              {person.match_percentage}%
                            </span>{' '}
                            • {person.shared_interests_count} shared
                          </p>
                        </div>
                      </Link>
                      {relation.state === 'incoming_pending' && relation.row ? (
                        <Button
                          size="sm"
                          disabled={isBusy}
                          onClick={() =>
                            acceptSidebarMutation.mutate({
                              connectionId: relation.row!.id,
                              peerId: person.id,
                            })
                          }
                          className="px-2.5 py-1 text-[11px] shrink-0"
                        >
                          {isBusy ? 'Saving...' : 'Accept'}
                        </Button>
                      ) : relation.state === 'outgoing_pending' ? (
                        <Badge variant="muted">Pending</Badge>
                      ) : (
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={isBusy}
                          onClick={() => connectMutation.mutate(person.id)}
                          className="px-2.5 py-1 text-[11px] shrink-0"
                        >
                          {isBusy ? '...' : 'Connect'}
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card className="p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[13px] font-semibold text-[var(--ink-primary)]">
                Active circles
              </h2>
              <Link
                to="/communities"
                className="text-[12px] font-medium text-[var(--accent)] hover:underline"
              >
                Explore
              </Link>
            </div>
            <div className="divide-y divide-[var(--border-hairline)]">
              {communities.slice(0, 5).map((c) => (
                <Link
                  key={c.id}
                  to={`/communities/${c.id}`}
                  className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2 group"
                >
                  <span className="text-[13px] text-[var(--ink-secondary)] group-hover:text-[var(--accent)] truncate transition-colors">
                    {c.name}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--ink-muted)] tabular-nums shrink-0">
                    {c.member_count}
                  </span>
                </Link>
              ))}
            </div>
          </Card>
        </aside>
      </div>

      {/* Mobile Bottom Navigation (< md) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-[var(--bg-canvas)]/92 backdrop-blur-xl border-t border-[var(--border-hairline)] px-2 grid grid-cols-5 items-center"
      >
        {mobileNav.map((item) => {
          const IconComp = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors duration-150 ${
                  isActive
                    ? 'text-[var(--accent)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`
              }
            >
              <IconComp className="w-5 h-5" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
