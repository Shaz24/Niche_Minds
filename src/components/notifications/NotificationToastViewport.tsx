import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Bell, CheckCircle2, Info, Sparkles, X } from 'lucide-react';

export type PopupTone = 'info' | 'success' | 'warning' | 'error';

export interface PopupNotification {
  id: string;
  notificationId?: string;
  label: string;
  title: string;
  body?: string;
  linkPath?: string;
  tone?: PopupTone;
}

interface NotificationToastCardProps {
  item: PopupNotification;
  onDismiss: (id: string) => void;
  onOpen: (item: PopupNotification) => void;
}

function NotificationToastCard({ item, onDismiss, onOpen }: NotificationToastCardProps) {
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setTimeout(() => onDismiss(item.id), 7000);
    return () => window.clearTimeout(timer);
  }, [item.id, paused, onDismiss]);

  const tone = item.tone ?? 'info';
  const accentBorder =
    tone === 'success'
      ? 'border-[#2FC941]/45 shadow-[0_18px_45px_rgba(0,0,0,0.6),0_0_28px_rgba(47,201,65,0.16)]'
      : tone === 'error'
        ? 'border-[#FF5F54]/45 shadow-[0_18px_45px_rgba(0,0,0,0.6),0_0_28px_rgba(255,95,84,0.16)]'
        : 'border-[#7DA0FF]/50 shadow-[0_18px_45px_rgba(0,0,0,0.6),0_0_30px_rgba(49,86,196,0.28)]';

  const iconStyle =
    tone === 'success'
      ? 'bg-[#2FC941]/15 border-[#2FC941]/40 text-[#2FC941]'
      : tone === 'error'
        ? 'bg-[#FF5F54]/15 border-[#FF5F54]/40 text-[#FF5F54]'
        : 'bg-[#0F1A38] border-[#7DA0FF]/40 text-[#7DA0FF]';

  const Icon =
    tone === 'success' ? CheckCircle2 : tone === 'error' ? Info : item.linkPath ? Bell : Sparkles;

  return (
    <div
      role="status"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={`pointer-events-auto rounded-2xl bg-[#0D111C]/95 backdrop-blur-2xl border p-3.5 flex items-start gap-3 transition-colors ${accentBorder}`}
    >
      <span
        className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${iconStyle}`}
      >
        <Icon className="w-4 h-4" />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#7DA0FF]">
            {item.label}
          </span>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => onDismiss(item.id)}
            className="inline-flex items-center justify-center w-6 h-6 rounded-full text-[#9AAAC2] hover:text-white hover:bg-white/[0.08] transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {item.linkPath ? (
          <button
            type="button"
            onClick={() => onOpen(item)}
            className="text-left w-full group mt-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg"
          >
            <p className="font-label text-label-md text-white group-hover:text-[#9AABFF] transition-colors">
              {item.title}
            </p>
            {item.body && (
              <p className="font-body text-body-sm text-[#9AAAC2] line-clamp-2 mt-0.5">
                {item.body}
              </p>
            )}
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#65C9FF] mt-1.5 group-hover:underline">
              <span>View details</span>
              <ArrowUpRight className="w-3 h-3" />
            </span>
          </button>
        ) : (
          <div className="mt-0.5">
            <p className="font-label text-label-md text-white">{item.title}</p>
            {item.body && (
              <p className="font-body text-body-sm text-[#9AAAC2] line-clamp-2 mt-0.5">
                {item.body}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function NotificationToastViewport({
  items,
  onDismiss,
  onOpen,
}: {
  items: PopupNotification[];
  onDismiss: (id: string) => void;
  onOpen: (item: PopupNotification) => void;
}) {
  const prefersReduced = useReducedMotion();

  if (items.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Live notifications"
      className="pointer-events-none fixed top-16 inset-x-3 sm:inset-x-auto sm:top-5 sm:right-5 sm:w-full sm:max-w-sm z-50 flex flex-col gap-2.5"
    >
      <AnimatePresence initial={false}>
        {items.map((item) =>
          prefersReduced ? (
            <div key={item.id}>
              <NotificationToastCard item={item} onDismiss={onDismiss} onOpen={onOpen} />
            </div>
          ) : (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <NotificationToastCard item={item} onDismiss={onDismiss} onOpen={onOpen} />
            </motion.div>
          )
        )}
      </AnimatePresence>
    </div>
  );
}
