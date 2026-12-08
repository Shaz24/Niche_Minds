import React, { useEffect, useRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Check, X } from 'lucide-react';
import { cn, getInitials } from '../../lib/utils';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-full font-label transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 disabled:opacity-50 disabled:cursor-not-allowed',
  {
    variants: {
      variant: {
        primary:
          'bg-primary text-on-primary shadow-[0_0_20px_rgba(57,139,255,0.28)] hover:bg-secondary focus-visible:ring-secondary',
        secondary:
          'bg-surface-container-high text-on-surface border border-outline-variant hover:border-primary hover:bg-surface-container-highest focus-visible:ring-primary',
        tertiary: 'text-secondary hover:bg-surface-container-high focus-visible:ring-secondary',
        danger: 'bg-error text-on-error hover:opacity-90 focus-visible:ring-error',
        success:
          'bg-surface-container-high border border-success/50 text-success hover:border-success focus-visible:ring-success',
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
        'rounded-md bg-surface-container/90 backdrop-blur-xl border border-outline-variant',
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
    tertiary: 'bg-tertiary-container text-on-tertiary-container',
    primary: 'bg-primary-container text-on-primary-container',
    success: 'bg-success/15 text-success border border-success/40',
    error: 'bg-error/15 text-error border border-error/40',
    muted: 'bg-surface-container-high text-on-surface-variant border border-outline-variant',
  }[variant];

  return (
    <span className={cn('px-2.5 py-0.5 rounded-full font-label text-label-sm', styles, className)}>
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
        'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
        selected
          ? 'bg-primary-container border-primary text-on-primary-container shadow-[0_0_16px_rgba(57,139,255,0.2)]'
          : 'bg-surface-container border-outline-variant text-on-surface-variant hover:border-primary hover:text-on-surface'
      )}
    >
      {selected ? <Check className="w-3.5 h-3.5" /> : icon}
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
        className={cn('rounded-full object-cover border border-outline-variant shrink-0', sizeClass, className)}
      />
    );
  }

  return (
    <span
      aria-label={name}
      className={cn(
        'inline-flex items-center justify-center rounded-full bg-primary-container text-on-primary-container border border-primary/40 font-headline shrink-0',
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
      className="rounded-xl bg-surface-container border border-outline-variant text-on-surface p-6 max-w-md w-[calc(100%-2rem)] shadow-[0_24px_64px_rgba(0,0,0,0.65)] backdrop:bg-surface/80 backdrop:backdrop-blur-md"
    >
      <header className="flex items-start justify-between gap-4 mb-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-title text-title-lg text-on-surface">{title}</h2>
          {subtitle && <p className="font-body text-body-sm text-on-surface-variant">{subtitle}</p>}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="inline-flex items-center justify-center w-8 h-8 rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors duration-state-change"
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
      <span className="w-12 h-12 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center text-secondary">
        {icon}
      </span>
      <h3 className="font-title text-title-md text-on-surface">{title}</h3>
      <p className="font-body text-body-md text-on-surface-variant max-w-md">{description}</p>
      {action}
    </Card>
  );
}
