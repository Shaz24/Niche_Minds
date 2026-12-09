import React, { useEffect, useRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Check, X } from 'lucide-react';
import { cn, getInitials } from '../../lib/utils';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-full font-label transition-all duration-state-change focus-visible:outline-none focus-visible:ring-2 disabled:opacity-50 disabled:cursor-not-allowed',
  {
    variants: {
      variant: {
        primary:
          'bg-gradient-to-r from-[#7DA0FF] to-[#65C9FF] text-[#070A12] font-semibold shadow-[0_0_24px_rgba(125,160,255,0.32)] hover:brightness-110 focus-visible:ring-secondary',
        secondary:
          'bg-white/[0.05] text-white border border-white/15 hover:border-[#7DA0FF]/60 hover:bg-white/[0.08] focus-visible:ring-primary',
        tertiary: 'text-[#7DA0FF] hover:bg-white/[0.06] focus-visible:ring-secondary',
        danger: 'bg-[#FF5F54] text-[#1A0503] font-semibold hover:opacity-90 focus-visible:ring-error',
        success:
          'bg-[#2FC941]/15 border border-[#2FC941]/45 text-[#2FC941] hover:border-[#2FC941] focus-visible:ring-success',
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
        'rounded-2xl bg-[#0D111C]/88 backdrop-blur-xl border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_16px_40px_rgba(0,0,0,0.38)]',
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
          ? 'bg-[#0F1A38] border-[#7DA0FF]/70 text-white shadow-[0_0_20px_rgba(125,160,255,0.22)]'
          : 'bg-white/[0.03] border-white/10 text-[#9AAAC2] hover:border-[#7DA0FF]/40 hover:text-white'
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
      className="rounded-2xl bg-[#0D111C] border border-white/15 text-white p-6 max-w-md w-[calc(100%-2rem)] shadow-[0_32px_80px_rgba(0,0,0,0.75),0_0_40px_rgba(49,86,196,0.2)] backdrop:bg-[#070A12]/80 backdrop:backdrop-blur-md"
    >
      <header className="flex items-start justify-between gap-4 mb-4 pb-3 border-b border-white/10">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F54]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#FFBE32]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#2FC941]" />
          </div>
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
