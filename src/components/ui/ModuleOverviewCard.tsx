import type { LucideIcon } from 'lucide-react';
import { SurfaceCard } from './SurfaceCard';

interface ModuleOverviewCardProps {
  icon: LucideIcon;
  title: string;
  phase?: number;
  summary: string;
  savedCountLabel: string;
  savedCount: number;
  capabilities: string[];
  note?: string;
}

export function ModuleOverviewCard({
  icon: Icon,
  title,
  summary,
  savedCountLabel,
  savedCount,
  capabilities,
  note,
}: ModuleOverviewCardProps) {
  return (
    <SurfaceCard className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-500 border border-sky-500/30">
            <Icon className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              {title}
            </h2>
            <p className="max-w-2xl text-sm text-[var(--text-secondary)]">
              {summary}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 px-4 py-2 text-left sm:text-right">
          <div className="text-xs text-[var(--text-muted)]">{savedCountLabel}</div>
          <div className="font-display text-xl font-bold text-[var(--text-primary)]">
            {savedCount}
          </div>
        </div>
      </div>

      <ul className="grid gap-2 sm:grid-cols-2 border-t border-[var(--border-subtle)] pt-4">
        {capabilities.map((item) => (
          <li
            key={item}
            className="flex items-start gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/35 px-3.5 py-2.5 text-sm text-[var(--text-secondary)]"
          >
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
            <span>{item}</span>
          </li>
        ))}
      </ul>

      {note && (
        <p className="text-xs text-[var(--text-muted)]">{note}</p>
      )}
    </SurfaceCard>
  );
}
