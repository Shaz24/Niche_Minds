import React, { useEffect, useRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Check, X } from 'lucide-react';
import { cn, getInitials } from '../../lib/utils';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-full font-label tracking-[-0.01em] transition-all duration-state-change focus-visible:outline-none focus-visible:ring-2 active:scale-[0.985] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100',
  {
    variants: {
      variant: {
        primary:
          'bg-gradient-to-b from-[#3F66DB] to-[#2D52C4] text-white keep-white border border-[#2445A8]/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(36,69,168,0.22)] hover:from-[#4A71E6] hover:to-[#355CD1] dark:from-[#7F9CF5] dark:to-[#5E7CE2] dark:text-[#070A12] dark:border-white/20 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_2px_8px_rgba(4,7,15,0.45)] dark:hover:from-[#8CA7F8] dark:hover:to-[#6B88EA] font-semibold focus-visible:ring-secondary',
        secondary:
          'bg-white/[0.045] text-[#F4F7FF] border border-white/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_1px_4px_rgba(4,7,15,0.28)] hover:border-white/25 hover:bg-white/[0.08] focus-visible:ring-primary',
        tertiary: 'text-[#9AABFF] hover:text-white hover:bg-white/[0.05] focus-visible:ring-secondary',
        danger:
          'bg-[#D94E45] text-white keep-white font-semibold border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_2px_8px_rgba(4,7,15,0.4)] hover:bg-[#E55B52] focus-visible:ring-error',
        success:
          'bg-[#2FC941]/10 border border-[#2FC941]/30 text-[#6FE386] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] hover:bg-[#2FC941]/15 hover:border-[#2FC941]/45 focus-visible:ring-success',
      },
      size: {
        sm: 'px-4 py-1.5 text-label-md',
        md: 'px-5 py-2.5 text-label-lg',
        lg: 'px-6 py-3 text-label-lg',
        icon: 'w-9 h-9 p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export function Button({
  variant,
  size,
  className,
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {children}
    </button>
  );
}

export function Card({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        'rounded-2xl bg-[#0D111C]/88 backdrop-blur-xl border border-white/10 shadow-[0_8px_28px_rgba(15,23,42,0.06)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_16px_40px_rgba(0,0,0,0.38)]',
        className
      )}
    >
      {children}
    </div>
  );
}

export function Badge({
  variant = 'tertiary',
  className,
  children,
}: {
  variant?: 'tertiary' | 'primary' | 'success' | 'error' | 'muted';
  className?: string;
  children: React.ReactNode;
}) {
  const styles = {
    tertiary: 'bg-[#0F1A38] text-[#7DA0FF] border border-[#7DA0FF]/30',
    primary: 'bg-[#3156C4]/35 text-[#DCE6FF] border border-[#7DA0FF]/40',
    success: 'bg-[#2FC941]/15 text-[#2FC941] border border-[#2FC941]/35',
    error: 'bg-[#FF5F54]/15 text-[#FF5F54] border border-[#FF5F54]/35',
    muted: 'bg-white/[0.04] text-[#9AAAC2] border border-white/10',
  }[variant];

  return (
    <span
      className={cn(
        'px-2.5 py-0.5 rounded-full font-mono text-[11px] tracking-tight',
        styles,
        className
      )}
    >
      {children}
    </span>
  );
}

export function FilterChip({
  label,
  selected,
  onClick,
  icon,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
  icon?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border font-label text-label-md transition-all duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
        selected
          ? 'bg-[#142042] border-[#7DA0FF]/50 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_1px_6px_rgba(4,7,15,0.35)]'
          : 'bg-white/[0.03] border-white/10 text-[#9AAAC2] hover:border-white/25 hover:bg-white/[0.05] hover:text-white'
      )}
    >
      {selected ? <Check className="w-3.5 h-3.5 text-[#7DA0FF]" /> : icon}
      <span>{label}</span>
    </button>
  );
}

export function UserAvatar({
  src,
  name,
  size = 'md',
  className,
}: {
  src?: string | null;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}) {
  const sizeClass = {
    sm: 'w-8 h-8 text-label-sm',
    md: 'w-10 h-10 text-label-md',
    lg: 'w-12 h-12 text-label-lg',
    xl: 'w-20 h-20 text-headline-sm',
  }[size];

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={cn(
          'rounded-full object-cover border border-white/15 shrink-0',
          sizeClass,
          className
        )}
      />
    );
  }

  return (
    <span
      aria-label={name}
      className={cn(
        'inline-flex items-center justify-center rounded-full bg-[#0F1A38] text-[#7DA0FF] border border-[#7DA0FF]/40 font-display shrink-0',
        sizeClass,
        className
      )}
    >
      {getInitials(name)}
    </span>
  );
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className="rounded-2xl bg-[#0D111C] border border-white/15 text-white p-6 max-w-md w-[calc(100%-2rem)] shadow-[0_24px_60px_rgba(15,23,42,0.16)] dark:shadow-[0_32px_80px_rgba(0,0,0,0.75),0_0_40px_rgba(49,86,196,0.2)] backdrop:bg-[#070A12]/80 backdrop:backdrop-blur-md"
    >
      <header className="flex items-start justify-between gap-4 mb-4 pb-3 border-b border-white/10">
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-title-lg text-white">{title}</h2>
          {subtitle && <p className="font-body text-body-sm text-[#9AAAC2]">{subtitle}</p>}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="inline-flex items-center justify-center w-8 h-8 rounded-full text-[#9AAAC2] hover:text-white hover:bg-white/[0.06] transition-colors duration-state-change"
        >
          <X className="w-4 h-4" />
        </button>
      </header>
      {children}
    </dialog>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <Card className="p-8 text-center flex flex-col items-center gap-3">
      <span className="w-12 h-12 rounded-full bg-[#0F1A38] border border-[#7DA0FF]/35 flex items-center justify-center text-[#7DA0FF]">
        {icon}
      </span>
      <h3 className="font-headline text-title-md text-white">{title}</h3>
      <p className="font-body text-body-md text-[#9AAAC2] max-w-md">{description}</p>
      {action}
    </Card>
  );
}
