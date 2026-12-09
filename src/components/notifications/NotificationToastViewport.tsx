import { useEffect, useRef, useState } from 'react';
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
  prefersReduced: boolean;
}

const POPUP_DURATION_MS = 7000;

function NotificationToastCard({
  item,
  onDismiss,
  onOpen,
  prefersReduced,
}: NotificationToastCardProps) {
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(1);
  const remainingRef = useRef(POPUP_DURATION_MS);

  useEffect(() => {
    if (paused) return;

    let frameId = 0;
    let lastTick = performance.now();

    const step = (now: number) => {
      const elapsed = now - lastTick;
      lastTick = now;
      remainingRef.current = Math.max(0, remainingRef.current - elapsed);
      setProgress(remainingRef.current / POPUP_DURATION_MS);

      if (remainingRef.current <= 0) {
        onDismiss(item.id);
        return;
      }
      frameId = window.requestAnimationFrame(step);
    };

    frameId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frameId);
  }, [item.id, paused, onDismiss]);

  const tone = item.tone ?? 'info';
  const accentBorder =
    tone === 'success'
      ? 'border-[#2FC941]/45 shadow-[0_14px_34px_rgba(15,23,42,0.1)] dark:shadow-[0_22px_50px_rgba(0,0,0,0.68),0_0_34px_rgba(47,201,65,0.2)]'
      : tone === 'error'
        ? 'border-[#FF5F54]/45 shadow-[0_14px_34px_rgba(15,23,42,0.1)] dark:shadow-[0_22px_50px_rgba(0,0,0,0.68),0_0_34px_rgba(255,95,84,0.2)]'
        : 'border-[#7DA0FF]/50 shadow-[0_14px_34px_rgba(15,23,42,0.1)] dark:shadow-[0_22px_50px_rgba(0,0,0,0.68),0_0_36px_rgba(49,86,196,0.32)]';

  const progressBarColor =
    tone === 'success'
      ? 'from-[#2FC941] via-[#65C9FF] to-[#2FC941]'
      : tone === 'error'
        ? 'from-[#FF5F54] via-[#FFBE32] to-[#FF5F54]'
        : 'from-[#398BFF] via-[#65C9FF] to-[#9AABFF]';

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
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className={`pointer-events-auto relative overflow-hidden rounded-2xl bg-[#0D111C]/95 backdrop-blur-2xl border p-3.5 flex items-start gap-3 transition-colors ${accentBorder}`}
    >
      {/* Subtle top-edge ambient sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
      />

      <motion.span
        initial={prefersReduced ? false : { scale: 0.6, rotate: -12, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 460, damping: 24, delay: 0.05 }}
        className={`relative w-9 h-9 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${iconStyle}`}
      >
        {!prefersReduced && (
          <motion.span
            aria-hidden="true"
            initial={{ scale: 0.9, opacity: 0.7 }}
            animate={{ scale: 1.55, opacity: 0 }}
            transition={{ duration: 0.75, ease: 'easeOut' }}
            className="absolute inset-0 rounded-full border border-current"
          />
        )}
        <Icon className="w-4 h-4 relative z-10" />
      </motion.span>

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
              <ArrowUpRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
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

      {/* Synchronized progress bar that pauses on hover/focus */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 inset-x-0 h-[2px] bg-white/[0.06]"
      >
        <div
          className={`h-full origin-left bg-gradient-to-r ${progressBarColor}`}
          style={{ transform: `scaleX(${progress})` }}
        />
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
  const prefersReduced = Boolean(useReducedMotion());

  return (
    <div
      aria-live="polite"
      aria-label="Live notifications"
      className="pointer-events-none fixed top-16 inset-x-3 sm:inset-x-auto sm:top-5 sm:right-5 sm:w-full sm:max-w-sm z-50 flex flex-col gap-2.5"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {items.map((item) =>
          prefersReduced ? (
            <div key={item.id}>
              <NotificationToastCard
                item={item}
                onDismiss={onDismiss}
                onOpen={onOpen}
                prefersReduced
              />
            </div>
          ) : (
            <motion.div
              key={item.id}
              layout
              drag="x"
              dragConstraints={{ left: 0, right: 160 }}
              dragElastic={{ left: 0.08, right: 0.5 }}
              onDragEnd={(_e, info) => {
                if (info.offset.x > 75 || info.velocity.x > 400) {
                  onDismiss(item.id);
                }
              }}
              initial={{ opacity: 0, x: 42, y: -8, scale: 0.92, filter: 'blur(6px)' }}
              animate={{
                opacity: 1,
                x: 0,
                y: 0,
                scale: 1,
                filter: 'blur(0px)',
                transition: {
                  type: 'spring',
                  stiffness: 380,
                  damping: 28,
                  mass: 0.85,
                },
              }}
              exit={{
                opacity: 0,
                x: 56,
                scale: 0.92,
                filter: 'blur(4px)',
                transition: {
                  duration: 0.22,
                  ease: [0.32, 0.72, 0, 1],
                },
              }}
              whileHover={{ y: -2, scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              className="touch-pan-y"
            >
              <NotificationToastCard
                item={item}
                onDismiss={onDismiss}
                onOpen={onOpen}
                prefersReduced={false}
              />
            </motion.div>
          )
        )}
      </AnimatePresence>
    </div>
  );
}
