import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { formatRelativeTime } from '../../lib/utils';
import { AppShell } from '../../components/layout/AppShell';
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../../services/notification.service';
import { Button, Card, EmptyState, UserAvatar } from '../../components/ui/primitives';

export function NotificationsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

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

  return (
    <AppShell>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-on-surface">
            Notifications
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Realtime alerts for connection requests, thread replies, and community announcements.
          </p>
        </div>
        <Button
          size="sm"
          variant="secondary"
          disabled={markAllMutation.isPending || notifications.every((n) => n.is_read)}
          onClick={() => markAllMutation.mutate()}
        >
          <CheckCheck className="w-4 h-4" />
          <span>Mark all read</span>
        </Button>
      </header>

      {isLoading ? (
        <Card className="p-6 text-body-md text-on-surface-variant">Loading notifications...</Card>
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={<Bell className="w-5 h-5" />}
          title="All caught up"
          description="You will see connection requests and discussion replies here."
        />
      ) : (
        <div className="flex flex-col gap-3">
          {notifications.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={async () => {
                if (!n.is_read) await markOneMutation.mutateAsync(n.id);
                navigate(n.link_path || '/discover');
              }}
              className={`w-full text-left rounded-md border p-4 flex items-center justify-between gap-4 transition-colors duration-state-change ${
                !n.is_read
                  ? 'bg-surface-container-high/70 border-primary/50'
                  : 'bg-surface-container/80 border-outline-variant'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                {n.actor ? (
                  <UserAvatar src={n.actor.avatar_url} name={n.actor.full_name} size="md" />
                ) : (
                  <span className="w-10 h-10 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                    <Bell className="w-5 h-5" />
                  </span>
                )}
                <div className="min-w-0">
                  <p className="font-label text-label-lg text-on-surface">{n.title}</p>
                  {n.body && (
                    <p className="font-body text-body-sm text-on-surface-variant truncate">{n.body}</p>
                  )}
                </div>
              </div>
              <span className="font-mono text-label-sm text-on-surface-variant shrink-0">
                {formatRelativeTime(n.created_at)}
              </span>
            </button>
          ))}
        </div>
      )}
    </AppShell>
  );
}
