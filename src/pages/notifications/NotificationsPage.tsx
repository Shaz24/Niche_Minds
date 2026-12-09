import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, BellRing, CheckCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useNotificationPopup } from '../../contexts/NotificationPopupContext';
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
  const { browserPermission, requestBrowserNotifications } = useNotificationPopup();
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
          <p className="font-mono text-[11px] uppercase tracking-widest text-[#7DA0FF]">
            REALTIME SIGNALS
          </p>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-white">
            Notifications
          </h1>
          <p className="font-body text-body-md text-[#9AAAC2]">
            Realtime alerts for connection requests, thread replies, and community announcements.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {browserPermission !== 'unsupported' && browserPermission !== 'granted' && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => requestBrowserNotifications()}
            >
              <BellRing className="w-4 h-4 text-[#7DA0FF]" />
              <span>
                {browserPermission === 'denied'
                  ? 'Browser alerts blocked'
                  : 'Enable browser popups'}
              </span>
            </Button>
          )}
          {browserPermission === 'granted' && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#2FC941]/10 border border-[#2FC941]/30 font-mono text-[11px] text-[#2FC941]">
              <BellRing className="w-3.5 h-3.5" />
              <span>Browser popups active</span>
            </span>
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
        </div>
      </header>

      {isLoading ? (
        <Card className="p-6 text-body-md text-[#9AAAC2]">Loading notifications...</Card>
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
                const destination =
                  n.type === 'connection_request' && (!n.link_path || n.link_path === '/notifications')
                    ? '/people?tab=requests'
                    : n.link_path || '/discover';
                navigate(destination);
              }}
              className={`w-full text-left rounded-2xl border p-4 flex items-center justify-between gap-4 transition-colors duration-state-change ${
                !n.is_read
                  ? 'bg-[#0F1A38]/70 border-[#7DA0FF]/50 shadow-[0_0_24px_rgba(49,86,196,0.2)]'
                  : 'bg-[#0D111C]/80 border-white/10 hover:border-white/25'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                {n.actor ? (
                  <UserAvatar src={n.actor.avatar_url} name={n.actor.full_name} size="md" />
                ) : (
                  <span className="w-10 h-10 rounded-full bg-[#0F1A38] border border-[#7DA0FF]/40 text-[#7DA0FF] flex items-center justify-center shrink-0">
                    <Bell className="w-5 h-5" />
                  </span>
                )}
                <div className="min-w-0">
                  <p className="font-label text-label-lg text-white">{n.title}</p>
                  {n.body && (
                    <p className="font-body text-body-sm text-[#9AAAC2] truncate">{n.body}</p>
                  )}
                </div>
              </div>
              <span className="font-mono text-[11px] text-[#7DA0FF] shrink-0">
                {formatRelativeTime(n.created_at)}
              </span>
            </button>
          ))}
        </div>
      )}
    </AppShell>
  );
}
