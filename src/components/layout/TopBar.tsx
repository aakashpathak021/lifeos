import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Moon, Sun, Zap } from 'lucide-react';
import { getRouteMeta } from '../../app/routes';
import { useLifeOS } from '../../store/LifeOSContext';
import { InstallAppButton } from '../pwa/InstallAppButton';

function formatClock(date: Date, timeZone: string): { dateStr: string; timeStr: string } {
  try {
    const dateStr = new Intl.DateTimeFormat(undefined, {
      timeZone,
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    }).format(date);
    const timeStr = new Intl.DateTimeFormat(undefined, {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
    return { dateStr, timeStr };
  } catch {
    return {
      dateStr: date.toDateString(),
      timeStr: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
  }
}

export function TopBar() {
  const { pathname } = useLocation();
  const route = getRouteMeta(pathname);
  const { state, levelInfo, toggleTheme } = useLifeOS();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const { dateStr, timeStr } = formatClock(now, state.user.timezone);
  const isDark = state.user.preferences.theme === 'dark';

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/75 backdrop-blur-xl px-4 sm:px-6">
      <h1 className="font-display truncate text-lg font-bold text-[var(--text-primary)]">
        {route.label}
      </h1>

      <div className="flex items-center gap-2 sm:gap-3">
        <div className="hidden md:flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 px-3 py-1.5 text-xs text-[var(--text-secondary)]">
          <span className="font-medium text-[var(--text-primary)]">{dateStr}</span>
          <span aria-hidden="true">·</span>
          <span>{timeStr}</span>
        </div>

        <Link
          to="/streaks"
          className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-sky-500/25 bg-sky-500/10 px-2.5 py-1.5 text-xs font-semibold text-sky-600 dark:text-sky-300 hover:bg-sky-500/20 lifeos-focus"
        >
          <Zap className="h-3.5 w-3.5" />
          <span>Lv.{levelInfo.level}</span>
          <span className="opacity-75">· {state.progress.totalXP} XP</span>
        </Link>

        <InstallAppButton compact />

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 text-[var(--text-primary)] hover:border-[var(--border-strong)] lifeos-focus cursor-pointer"
        >
          {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-indigo-600" />}
        </button>
      </div>
    </header>
  );
}
