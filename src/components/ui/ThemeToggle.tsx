import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { cn } from '../../lib/utils';

export function ThemeToggle({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === 'light';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
      title={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-full border font-label text-label-md transition-all duration-state-change active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
        'dark:bg-white/[0.045] dark:border-white/12 dark:text-[#DCE6FF] dark:hover:bg-white/[0.08] dark:hover:border-white/25',
        'bg-[#EEF2FA] border-slate-300/80 text-slate-700 hover:bg-[#E2E8F5] hover:border-slate-400',
        compact ? 'w-9 h-9 p-0' : 'px-3 py-1.5',
        className
      )}
    >
      {isLight ? (
        <Moon className="w-4 h-4 text-[#2F58CC]" />
      ) : (
        <Sun className="w-4 h-4 text-[#9AABFF]" />
      )}
      {!compact && <span>{isLight ? 'Dark' : 'Light'}</span>}
    </button>
  );
}
