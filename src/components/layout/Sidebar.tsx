import { NavLink } from 'react-router-dom';
import { Coins, PanelLeftClose, PanelLeftOpen, Sparkles, Zap } from 'lucide-react';
import { APP_ROUTES, NAV_GROUPS, type NavGroupId } from '../../app/routes';
import { useLifeOS } from '../../store/LifeOSContext';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

const GROUP_ORDER: NavGroupId[] = ['core', 'trackers', 'growth', 'system'];

export function Sidebar({ collapsed, onToggleCollapse }: SidebarProps) {
  const { state, levelInfo } = useLifeOS();

  return (
    <aside
      aria-label="Primary navigation"
      className={[
        'hidden lg:flex lg:flex-col lg:shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 backdrop-blur-xl transition-all duration-200',
        collapsed ? 'w-20' : 'w-68',
      ].join(' ')}
    >
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-indigo-500 text-slate-950 shadow-lg shadow-sky-500/25">
            <Sparkles className="h-5 w-5" />
          </div>
          {!collapsed && (
            <div className="font-display text-base font-bold tracking-tight text-[var(--text-primary)]">
              LIFEOS
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] lifeos-focus cursor-pointer"
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Mini XP / Level card */}
      {!collapsed && (
        <div className="mx-3 mt-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--text-primary)]">
              Lv.{levelInfo.level} · {levelInfo.name}
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-amber-500">
              <Coins className="h-3.5 w-3.5" />
              {state.progress.coins}
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-300/40 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-400 to-indigo-500 transition-all duration-300"
              style={{ width: `${levelInfo.progressPercent}%` }}
            />
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1">
              <Zap className="h-3 w-3 text-sky-400" />
              {state.progress.totalXP} XP
            </span>
            <span>
              {levelInfo.nextLevelMinXP !== null
                ? `Next: ${levelInfo.nextLevelMinXP} XP`
                : 'Max level'}
            </span>
          </div>
        </div>
      )}

      {/* Navigation groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
        {GROUP_ORDER.map((groupId) => {
          const items = APP_ROUTES.filter((r) => r.group === groupId);
          return (
            <div key={groupId}>
              {!collapsed && (
                <div className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {NAV_GROUPS[groupId]}
                </div>
              )}
              <ul className="space-y-1">
                {items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.path}>
                      <NavLink
                        to={item.path}
                        end={item.path === '/'}
                        title={collapsed ? item.label : undefined}
                        className={({ isActive }) =>
                          [
                            'group flex items-center gap-3 rounded-xl px-2.5 py-2 text-sm font-medium transition-all duration-150 lifeos-focus',
                            collapsed ? 'justify-center' : '',
                            isActive
                              ? 'bg-sky-500/15 text-sky-600 dark:text-sky-300 border border-sky-500/30 shadow-sm'
                              : 'text-[var(--text-secondary)] border border-transparent hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]',
                          ]
                            .filter(Boolean)
                            .join(' ')
                        }
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {!collapsed && (
                          <span className="truncate">{item.label}</span>
                        )}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
