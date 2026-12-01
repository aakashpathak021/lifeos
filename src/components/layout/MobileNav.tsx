import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  CheckSquare,
  Clock,
  LayoutDashboard,
  Menu,
  Sparkles,
  X,
} from 'lucide-react';
import { APP_ROUTES, NAV_GROUPS, type NavGroupId } from '../../app/routes';

const QUICK_ROUTES = [
  { path: '/', label: 'Home', icon: LayoutDashboard },
  { path: '/habits', label: 'Habits', icon: CheckSquare },
  { path: '/routine', label: 'Routine', icon: Clock },
];

const GROUP_ORDER: NavGroupId[] = ['core', 'trackers', 'growth', 'system'];

export function MobileNav() {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      {/* Bottom quick-action bar on mobile/tablet */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed bottom-0 inset-x-0 z-40 flex items-center justify-around border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-xl px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] lg:hidden"
      >
        {QUICK_ROUTES.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                [
                  'flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[11px] font-medium lifeos-focus',
                  isActive
                    ? 'text-sky-500'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                ].join(' ')
              }
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-expanded={drawerOpen}
          aria-label="Open all LIFEOS pages"
          className="flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] lifeos-focus cursor-pointer"
        >
          <Menu className="h-5 w-5" />
          <span>All Pages</span>
        </button>
      </nav>

      {/* Full navigation drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="All LIFEOS navigation links"
        >
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="fixed inset-y-0 right-0 flex w-80 max-w-[85vw] flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-[var(--border-subtle)] px-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-sky-400 to-indigo-500 text-slate-950">
                  <Sparkles className="h-4 w-4" />
                </div>
                <span className="font-display font-bold text-[var(--text-primary)]">
                  LIFEOS Menu
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] lifeos-focus cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              {GROUP_ORDER.map((groupId) => (
                <div key={groupId}>
                  <div className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    {NAV_GROUPS[groupId]}
                  </div>
                  <ul className="space-y-1">
                    {APP_ROUTES.filter((r) => r.group === groupId).map(
                      (item) => {
                        const Icon = item.icon;
                        return (
                          <li key={item.path}>
                            <NavLink
                              to={item.path}
                              end={item.path === '/'}
                              onClick={() => setDrawerOpen(false)}
                              className={({ isActive }) =>
                                [
                                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium lifeos-focus',
                                  isActive
                                    ? 'bg-sky-500/15 text-sky-600 dark:text-sky-300 border border-sky-500/30'
                                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]',
                                ].join(' ')
                              }
                            >
                              <Icon className="h-4 w-4 shrink-0" />
                              <span>{item.label}</span>
                            </NavLink>
                          </li>
                        );
                      },
                    )}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
