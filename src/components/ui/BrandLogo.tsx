import { cn } from '../../lib/utils';

export function BrandLogo({
  size = 'sm',
  className,
}: {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const sizeClass = {
    sm: 'w-8 h-8',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
  }[size];

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-full overflow-hidden bg-[#04060D] border border-[#7DA0FF]/35 shrink-0',
        sizeClass,
        className
      )}
    >
      <img
        src="/images/logo.jpg"
        alt="oneUPONzero logo"
        className="w-full h-full object-cover scale-110"
      />
    </span>
  );
}
