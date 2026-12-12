import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, BellRing, CheckCheck, Trash2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useNotificationPopup } from '../../contexts/NotificationPopupContext';
import { formatRelativeTime } from '../../lib/utils';
import { AppShell } from '../../components/layout/AppShell';
import {
  deleteAllNotifications,
  deleteNotification,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../../services/notification.service';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  PageHero,
  SegmentedTabs,
  UserAvatar,
} from '../../components/ui/primitives';

export function NotificationsPage() {
  const { user } = useAuth();
  const { browserPermission, requestBrowserNotifications, pushPopup } = useNotificationPopup();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['notifications', user?.id],
    queryFn: () => listNotifications(user!.id),
    enabled: Boolean(user?.id),
  });

  const markOneMutation = useMutation({
    mutationFn: (id: string) => markNotificationRead(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications', user?.id] }),
  });

  const markAllMutation = useMutation({
    mutationFn: () => markAllNotificationsRead(user!.id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications', user?.id] }),
  });

  const deleteOneMutation = useMutation({
    mutationFn: (id: string) => deleteNotification(id),
    onMutate: (id) => {
      setDeletingId(id);
      setDeleteError(null);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications', user?.id] });
      pushPopup({
        label: 'NOTIFICATIONS',
        title: 'Notification deleted',
        tone: 'info',
      });
    },
    onError: (err) => {
      setDeleteError(err instanceof Error ? err.message : 'Unable to delete notification.');
    },
    onSettled: () => {
      setDeletingId(null);
    },
  });

  const clearAllMutation = useMutation({
    mutationFn: () => deleteAllNotifications(user!.id),
    onMutate: () => setDeleteError(null),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications', user?.id] });
      pushPopup({
        label: 'NOTIFICATIONS',
        title: 'All notifications cleared',
        tone: 'info',
      });
    },
    onError: (err) => {
      setDeleteError(err instanceof Error ? err.message : 'Unable to clear notifications.');
    },
  });

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.is_read).length,
    [notifications]
  );

  const visibleNotifications = useMemo(
    () => (filter === 'unread' ? notifications.filter((n) => !n.is_read) : notifications),
    [filter, notifications]
  );

  return (
    <AppShell>
      <PageHero
        eyebrow="REALTIME ALERTS"
        icon={<Bell className="w-3.5 h-3.5" />}
        title="Notifications"
        description="Realtime alerts for connection requests, replies, mentions, and circle updates."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {browserPermission !== 'unsupported' && browserPermission !== 'granted' && (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => requestBrowserNotifications()}
              >
                <BellRing className="w-4 h-4 text-[var(--accent)]" />
                <span>
                  {browserPermission === 'denied'
                    ? 'Browser alerts blocked'
                    : 'Enable browser popups'}
                </span>
              </Button>
            )}
            {browserPermission === 'granted' && (
              <Badge variant="success" className="px-3 py-1.5">
                <BellRing className="w-3.5 h-3.5" />
                <span>Browser popups active</span>
              </Badge>
            )}
            <Button
              size="sm"
              variant="secondary"
              disabled={markAllMutation.isPending || notifications.every((n) => n.is_read)}
              onClick={() => markAllMutation.mutate()}
            >
              <CheckCheck className="w-4 h-4" />
              <span>Mark all read</span>
            </Button>
            {notifications.length > 0 && (
              <Button
                size="sm"
                variant="secondary"
                disabled={clearAllMutation.isPending}
                onClick={() => clearAllMutation.mutate()}
              >
                <Trash2 className="w-4 h-4 text-red-500" />
                <span>{clearAllMutation.isPending ? 'Clearing...' : 'Clear all'}</span>
              </Button>
            )}
          </div>
        }
      >
        <SegmentedTabs
          ariaLabel="Filter notifications"
          value={filter}
          onChange={setFilter}
          tabs={[
            { id: 'all', label: `All (${notifications.length})` },
            { id: 'unread', label: `Unread (${unreadCount})` },
          ]}
        />
      </PageHero>

      {deleteError && (
        <div
          role="alert"
          className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-2.5 text-[13px] text-red-500"
        >
          {deleteError}
        </div>
      )}

      {isLoading ? (
        <Card className="p-6 text-[14px] text-[var(--ink-muted)]">Loading notifications...</Card>
      ) : visibleNotifications.length === 0 ? (
        <EmptyState
          icon={<Bell className="w-5 h-5" />}
          title={filter === 'unread' ? 'No unread alerts' : 'All caught up'}
          description="You will see connection requests and discussion replies here."
        />
      ) : (
        <Card className="divide-y divide-[var(--border-hairline)] overflow-hidden">
          {visibleNotifications.map((n) => (
            <div
              key={n.id}
              className={`p-4 flex items-center justify-between gap-3 transition-colors ${
                !n.is_read
                  ? 'bg-[var(--accent-soft)]'
                  : 'hover:bg-[var(--bg-elevated)]/60'
              }`}
            >
              <button
                type="button"
                onClick={async () => {
                  if (!n.is_read) await markOneMutation.mutateAsync(n.id);
                  const destination =
                    n.type === 'connection_request' &&
                    (!n.link_path || n.link_path === '/notifications')
                      ? '/people?tab=requests'
                      : n.link_path || '/discover';
                  navigate(destination);
                }}
                className="flex items-center gap-3 min-w-0 flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-lg"
              >
                <span
                  aria-hidden="true"
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    !n.is_read ? 'bg-[var(--accent)]' : 'bg-transparent'
                  }`}
                />
                {n.actor ? (
                  <UserAvatar src={n.actor.avatar_url} name={n.actor.full_name} size="md" />
                ) : (
                  <span className="w-10 h-10 rounded-full bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent)] flex items-center justify-center shrink-0">
                    <Bell className="w-4 h-4" />
                  </span>
                )}
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-[var(--ink-primary)]">{n.title}</p>
                  {n.body && (
                    <p className="text-[13px] text-[var(--ink-muted)] truncate">{n.body}</p>
                  )}
                </div>
              </button>

              <div className="flex items-center gap-2 shrink-0">
                <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                  {formatRelativeTime(n.created_at)}
                </span>
                <button
                  type="button"
                  aria-label="Delete notification"
                  title="Delete notification"
                  disabled={deletingId === n.id || clearAllMutation.isPending}
                  onClick={() => deleteOneMutation.mutate(n.id)}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[var(--ink-muted)] hover:text-red-500 hover:bg-red-500/10 transition-colors disabled:opacity-40"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </Card>
      )}
    </AppShell>
  );
}
