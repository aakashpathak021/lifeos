import type { LucideIcon } from 'lucide-react';

export interface ModuleTabItem<T extends string> {
  id: T;
  label: string;
  icon: LucideIcon;
}

interface ModuleTabsProps<T extends string> {
  tabs: ModuleTabItem<T>[];
  activeTab: T;
  onChange: (id: T) => void;
  rightSlot?: React.ReactNode;
}

export function ModuleTabs<T extends string>({
  tabs,
  activeTab,
  onChange,
  rightSlot,
}: ModuleTabsProps<T>) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div
        role="tablist"
        className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(tab.id)}
              className={[
                'inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors lifeos-focus cursor-pointer',
                active
                  ? 'bg-sky-500 text-slate-950 font-semibold shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
              ].join(' ')}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
      {rightSlot}
    </div>
  );
}
