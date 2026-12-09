import React, { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion, useReducedMotion } from 'motion/react';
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
import { Button, Card, UserAvatar } from '../ui/primitives';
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
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
  );

  useEffect(() => {
    const t = window.setInterval(() => {
      setClock(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }));
    }, 30_000);
    return () => window.clearInterval(t);
  }, []);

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
    { to: '/communities', label: 'Groups', icon: Users },
    { to: '/discussions', label: 'Discuss', icon: MessageSquareText },
    { to: '/people', label: 'People', icon: UserSearch },
    { to: profileUrl, label: 'Profile', icon: User },
  ];

  const navContent = (
    <div className="flex flex-col gap-5 h-full justify-between">
      <div className="flex flex-col gap-5">
        {/* Brand Header */}
        <div className="flex items-center justify-between px-2">
          <Link
            to="/discover"
            onClick={() => setDrawerOpen(false)}
            className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-full"
          >
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#0F1A38] border border-[#7DA0FF]/40 text-[#7DA0FF]">
              <Network className="w-4 h-4" />
            </span>
            <span className="font-display font-semibold text-title-md text-white">oneUPONzero</span>
          </Link>
          <ThemeToggle compact />
        </div>

        <div className="mx-2 px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/10 flex items-center justify-between font-mono text-[11px] text-[#9AAAC2]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#2FC941] animate-pulse" />
            <span>Active</span>
          </span>
          <span className="tabular-nums text-[#7DA0FF]">{clock}</span>
        </div>

        <div className="flex flex-col gap-1">
          <p className="px-3 pb-1 font-mono text-[10px] uppercase tracking-widest text-[#9AAAC2]/70">
            Workspace
          </p>
          <nav aria-label="Main navigation" className="flex flex-col gap-1">
            {primaryNav.map((item) => {
              const IconComp = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setDrawerOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3.5 py-2.5 rounded-xl font-label text-label-md transition-all duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      isActive
                        ? 'bg-[#121D3B] text-white border border-[#7DA0FF]/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_2px_8px_rgba(4,7,15,0.3)]'
                        : 'text-[#9AAAC2] hover:text-white hover:bg-white/[0.04] border border-transparent'
                    }`
                  }
                >
                  <span className="flex items-center gap-3">
                    <IconComp className="w-4 h-4 text-[#7DA0FF]" />
                    <span>{item.label}</span>
                  </span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-[#3F66DB] text-white dark:bg-[#7DA0FF] dark:text-[#070A12] keep-white font-mono text-[11px] font-semibold tabular-nums">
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
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-label text-label-md transition-all duration-state-change ${
                  isActive
                    ? 'bg-[#121D3B] text-white border border-[#7DA0FF]/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_2px_8px_rgba(4,7,15,0.3)]'
                    : 'text-[#9AAAC2] hover:text-white hover:bg-white/[0.04] border border-transparent'
                }`
              }
            >
              <Search className="w-4 h-4 text-[#7DA0FF]" />
              <span>Global search</span>
            </NavLink>

            {isStaff && (
              <NavLink
                to="/admin"
                onClick={() => setDrawerOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-label text-label-md transition-all duration-state-change ${
                    isActive
                      ? 'bg-[#0F1A38] text-white border border-[#7DA0FF]/50'
                      : 'text-[#65C9FF] hover:bg-white/[0.04] border border-transparent'
                  }`
                }
              >
                <ShieldAlert className="w-4 h-4" />
                <span>Admin console</span>
              </NavLink>
            )}
          </nav>
        </div>
      </div>

      {profile && (
        <Link
          to={profileUrl}
          onClick={() => setDrawerOpen(false)}
          className="p-3 rounded-xl bg-white/[0.03] border border-white/10 hover:border-[#7DA0FF]/40 flex items-center gap-3 transition-colors"
        >
          <UserAvatar src={profile.avatar_url} name={profile.full_name} size="md" />
          <div className="min-w-0">
            <p className="font-label text-label-md text-white truncate">{profile.full_name}</p>
            <p className="font-mono text-[11px] text-[#9AAAC2] truncate">@{profile.username}</p>
          </div>
        </Link>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col lg:block pb-20 md:pb-0 bg-[#070A12] text-white relative overflow-x-hidden atmos-grid-bg">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/3 w-[680px] h-[420px] rounded-full bg-[#3156C4]/18 blur-[140px]" />
        <div className="absolute top-1/2 -right-24 w-[420px] h-[420px] rounded-full bg-[#65C9FF]/10 blur-[140px]" />
      </div>

      {/* Tablet & Mobile Top Bar (< lg) */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#070A12]/85 backdrop-blur-xl border-b border-white/10 px-gutter-md h-14 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={() => setDrawerOpen(true)}
            className="hidden md:inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/[0.04] border border-white/15 text-white"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link to="/discover" className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#0F1A38] border border-[#7DA0FF]/40 text-[#7DA0FF]">
              <Network className="w-4 h-4" />
            </span>
            <span className="font-display font-semibold text-title-md text-white">oneUPONzero</span>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle compact />
          <button
            type="button"
            aria-label="Global search"
            onClick={() => navigate('/search')}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/[0.04] border border-white/10 text-[#9AAAC2] hover:text-white"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Notifications"
            onClick={() => navigate('/notifications')}
            className="relative inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/[0.04] border border-white/10 text-[#9AAAC2] hover:text-white"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 px-1.5 min-w-[18px] h-[18px] rounded-full bg-[#7DA0FF] text-[#070A12] font-mono text-[10px] font-semibold flex items-center justify-center tabular-nums">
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
            className="fixed inset-0 bg-[#070A12]/80 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-[#0B0F1A] border-r border-white/10 p-5 h-full overflow-y-auto">
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setDrawerOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/[0.06] flex items-center justify-center text-[#9AAAC2]"
            >
              <X className="w-4 h-4" />
            </button>
            {navContent}
          </aside>
        </div>
      )}

      {/* 3-Column Atmos Workspace */}
      <div className="relative z-10 min-h-screen max-w-[1380px] mx-auto grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_285px] lg:grid-cols-[248px_minmax(0,1fr)_305px] gap-gutter-lg px-gutter-md lg:px-gutter-lg">
        <aside className="hidden lg:flex min-h-screen sticky top-0 max-h-screen py-6 flex-col border-r border-white/10 pr-gutter-md">
          {navContent}
        </aside>

        <main className="py-5 lg:py-6 flex flex-col gap-gutter-lg min-w-0">
          {prefersReduced ? (
            children
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col gap-gutter-lg"
            >
              {children}
            </motion.div>
          )}
        </main>

        <aside className="hidden md:flex min-h-screen py-6 flex-col gap-gutter-lg border-l border-white/10 pl-gutter-md">
          {rightSidebarExtras}

          <Card className="p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#7DA0FF]">
                  Discovery
                </p>
                <h2 className="font-headline text-title-md text-white">Suggested connections</h2>
              </div>
              <Link to="/people" className="font-mono text-[11px] text-[#7DA0FF] hover:underline">
                See all
              </Link>
            </div>
            {sidebarConnectError && (
              <p className="font-body text-[12px] text-[#FF5F54] bg-[#FF5F54]/10 border border-[#FF5F54]/30 rounded-lg px-3 py-2">
                {sidebarConnectError}
              </p>
            )}
            {suggestedPeers.length === 0 ? (
              <p className="font-body text-body-sm text-[#9AAAC2]">
                {recommendedPeople.length === 0
                  ? 'Add interests in Settings to unlock peer recommendations.'
                  : 'You are connected with your top matches. Explore more on People.'}
              </p>
            ) : (
              <div className="flex flex-col gap-3.5">
                {suggestedPeers.map((person) => {
                  const relation = getConnectionRelation(connections, user?.id, person.id);
                  const isBusy = pendingPeerId === person.id;
                  return (
                    <div key={person.id} className="flex items-start justify-between gap-2.5">
                      <Link
                        to={`/profile/${person.username}`}
                        className="flex items-start gap-2.5 min-w-0"
                      >
                        <UserAvatar src={person.avatar_url} name={person.full_name} size="sm" />
                        <div className="min-w-0">
                          <p className="font-label text-label-md text-white truncate">
                            {person.full_name}
                          </p>
                          <p className="font-mono text-[11px] text-[#7DA0FF]">
                            {person.match_percentage}% match • {person.shared_interests_count} shared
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
                          className="px-3 py-1 text-[11px] shrink-0"
                        >
                          {isBusy ? 'Saving...' : 'Accept'}
                        </Button>
                      ) : relation.state === 'outgoing_pending' ? (
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled
                          className="px-3 py-1 text-[11px] shrink-0"
                        >
                          Pending
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={isBusy}
                          onClick={() => connectMutation.mutate(person.id)}
                          className="px-3 py-1 text-[11px] shrink-0"
                        >
                          {isBusy ? 'Sending...' : 'Connect'}
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card className="p-5 flex flex-col gap-3">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-[#65C9FF]">
                Live Channels
              </p>
              <h2 className="font-headline text-title-md text-white">Active communities</h2>
            </div>
            <div className="flex flex-col gap-2.5">
              {communities.slice(0, 4).map((c) => (
                <Link
                  key={c.id}
                  to={`/communities/${c.id}`}
                  className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg hover:bg-white/[0.04] transition-colors"
                >
                  <span className="font-body text-body-sm text-white truncate">{c.name}</span>
                  <span className="font-mono text-[11px] text-[#7DA0FF] tabular-nums shrink-0">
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
        className="md:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-[#0B0F1A]/90 backdrop-blur-xl border-t border-white/10 px-2 grid grid-cols-5 items-center"
      >
        {mobileNav.map((item) => {
          const IconComp = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 transition-colors duration-state-change ${
                  isActive ? 'text-[#7DA0FF]' : 'text-[#9AAAC2] hover:text-white'
                }`
              }
            >
              <IconComp className="w-5 h-5" />
              <span className="font-mono text-[10px]">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
