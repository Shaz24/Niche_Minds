import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from './AuthContext';
import { isSupabaseConfigured, supabase } from '../integrations/supabase/client';
import { markNotificationRead } from '../services/notification.service';
import { NotificationItem, NotificationType } from '../types/database';
import {
  NotificationToastViewport,
  PopupNotification,
  PopupTone,
} from '../components/notifications/NotificationToastViewport';

interface PushPopupInput {
  id?: string;
  notificationId?: string;
  label?: string;
  title: string;
  body?: string;
  linkPath?: string;
  tone?: PopupTone;
}

interface NotificationPopupContextValue {
  pushPopup: (input: PushPopupInput) => void;
  dismissPopup: (id: string) => void;
  browserPermission: NotificationPermission | 'unsupported';
  requestBrowserNotifications: () => Promise<NotificationPermission | 'unsupported'>;
}

const NotificationPopupContext = createContext<NotificationPopupContextValue | undefined>(
  undefined
);

function mapNotificationMeta(type: NotificationType): { label: string; tone: PopupTone } {
  switch (type) {
    case 'connection_request':
      return { label: 'CONNECTION REQUEST', tone: 'info' };
    case 'connection_accepted':
      return { label: 'CONNECTED', tone: 'success' };
    case 'discussion_reply':
      return { label: 'THREAD REPLY', tone: 'info' };
    case 'comment_reply':
      return { label: 'COMMENT REPLY', tone: 'info' };
    case 'mention':
      return { label: 'MENTION', tone: 'info' };
    case 'community_announcement':
      return { label: 'ANNOUNCEMENT', tone: 'info' };
    default:
      return { label: 'SIGNAL', tone: 'info' };
  }
}

function resolveNotificationDestination(n: NotificationItem): string {
  if (n.type === 'connection_request' && (!n.link_path || n.link_path === '/notifications')) {
    return '/people?tab=requests';
  }
  return n.link_path || '/notifications';
}

export function NotificationPopupProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [popups, setPopups] = useState<PopupNotification[]>([]);
  const seenNotificationIdsRef = useRef<Set<string>>(new Set());
  const [browserPermission, setBrowserPermission] = useState<NotificationPermission | 'unsupported'>(
    () =>
      typeof window !== 'undefined' && 'Notification' in window
        ? window.Notification.permission
        : 'unsupported'
  );

  const dismissPopup = useCallback((id: string) => {
    setPopups((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushPopup = useCallback((input: PushPopupInput) => {
    const id = input.id ?? `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const nextItem: PopupNotification = {
      id,
      notificationId: input.notificationId,
      label: input.label ?? 'NOTIFICATION',
      title: input.title,
      body: input.body,
      linkPath: input.linkPath,
      tone: input.tone ?? 'info',
    };

    setPopups((prev) => [nextItem, ...prev.filter((item) => item.id !== id)].slice(0, 4));
  }, []);

  const handleOpenPopup = useCallback(
    async (item: PopupNotification) => {
      dismissPopup(item.id);
      if (item.notificationId && user?.id) {
        try {
          await markNotificationRead(item.notificationId);
          queryClient.invalidateQueries({ queryKey: ['notifications', user.id] });
        } catch {
          // Non-blocking read mark
        }
      }
      if (item.linkPath) {
        navigate(item.linkPath);
      }
    },
    [dismissPopup, navigate, queryClient, user?.id]
  );

  const requestBrowserNotifications = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setBrowserPermission('unsupported');
      return 'unsupported';
    }
    const result = await window.Notification.requestPermission();
    setBrowserPermission(result);
    if (result === 'granted') {
      pushPopup({
        label: 'BROWSER ALERTS',
        title: 'Desktop popup alerts enabled',
        body: 'You will also receive alerts when oneUPONzero is open in a background tab.',
        tone: 'success',
      });
    }
    return result;
  }, [pushPopup]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || !user?.id) {
      seenNotificationIdsRef.current.clear();
      return;
    }

    const userId = user.id;
    const channel = supabase
      .channel(`oneuponzero-popup-notifications-${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const incoming = payload.new as NotificationItem | undefined;
          if (!incoming?.id) return;
          if (seenNotificationIdsRef.current.has(incoming.id)) return;
          seenNotificationIdsRef.current.add(incoming.id);

          queryClient.invalidateQueries({ queryKey: ['notifications', userId] });
          if (
            incoming.type === 'connection_request' ||
            incoming.type === 'connection_accepted'
          ) {
            queryClient.invalidateQueries({ queryKey: ['connections', userId] });
          }

          const destination = resolveNotificationDestination(incoming);
          const meta = mapNotificationMeta(incoming.type);

          pushPopup({
            id: `db-${incoming.id}`,
            notificationId: incoming.id,
            label: meta.label,
            title: incoming.title,
            body: incoming.body || undefined,
            linkPath: destination,
            tone: meta.tone,
          });

          if (
            typeof window !== 'undefined' &&
            'Notification' in window &&
            window.Notification.permission === 'granted' &&
            document.visibilityState === 'hidden'
          ) {
            const browserNotif = new window.Notification(incoming.title, {
              body: incoming.body || 'Open oneUPONzero to view.',
              tag: incoming.id,
            });
            browserNotif.onclick = () => {
              window.focus();
              navigate(destination);
              browserNotif.close();
            };
          }
        }
      )
      .subscribe();

    return () => {
      supabase?.removeChannel(channel);
    };
  }, [user?.id, pushPopup, queryClient, navigate]);

  return (
    <NotificationPopupContext.Provider
      value={{ pushPopup, dismissPopup, browserPermission, requestBrowserNotifications }}
    >
      {children}
      <NotificationToastViewport
        items={popups}
        onDismiss={dismissPopup}
        onOpen={handleOpenPopup}
      />
    </NotificationPopupContext.Provider>
  );
}

export function useNotificationPopup() {
  const ctx = useContext(NotificationPopupContext);
  if (!ctx) {
    throw new Error('useNotificationPopup must be used inside NotificationPopupProvider');
  }
  return ctx;
}
