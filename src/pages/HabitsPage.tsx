import { useMemo, useState } from 'react';
import {
  Archive,
  Check,
  CheckSquare,
  Coins,
  Copy,
  Flame,
  Pause,
  Play,
  Plus,
  SlidersHorizontal,
  Trash2,
  Undo2,
  Zap,
} from 'lucide-react';
import type { Habit, HabitStatus } from '../types/lifeos';
import { useLifeOS } from '../store/LifeOSContext';
import { DEFAULT_HABIT_CATEGORIES } from '../store/seed';
import { SurfaceCard } from '../components/ui/SurfaceCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { HabitIcon } from '../components/ui/HabitIcon';
import { HabitFormModal } from '../components/habits/HabitFormModal';
import { WEEKDAY_SHORT } from '../utils/dates';
import { isHabitScheduledOnDate } from '../utils/streaks';

type StatusFilter = HabitStatus | 'all';

function describeSchedule(habit: Habit): string {
  if (habit.frequency === 'daily') return `Daily · ${habit.targetTime}`;
  if (habit.frequency === 'weekly')
    return `${habit.weeklyGoalCount}x / week · ${habit.targetTime}`;
  const days = habit.scheduledDays.map((d) => WEEKDAY_SHORT[d]).join(', ');
  return `${days} · ${habit.targetTime}`;
}

export function HabitsPage() {
  const {
    state,
    todayKey,
    addHabit,
    updateHabit,
    deleteHabit,
    duplicateHabit,
    setHabitStatus,
    toggleHabitCompletion,
  } = useLifeOS();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('active');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | undefined>(undefined);

  const categories = useMemo(
    () => [
      'All',
      ...Array.from(
        new Set([...DEFAULT_HABIT_CATEGORIES, ...state.customCategories]),
      ),
    ],
    [state.customCategories],
  );

  const completedTodaySet = useMemo(
    () =>
      new Set(
        state.habitCompletions
          .filter(
            (c) =>
              c.completionDate === todayKey &&
              c.completionStatus === 'completed',
          )
          .map((c) => c.habitId),
      ),
    [state.habitCompletions, todayKey],
  );

  const filteredHabits = useMemo(() => {
    return state.habits.filter((h) => {
      if (statusFilter !== 'all' && h.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && h.category !== categoryFilter) return false;
      return true;
    });
  }, [state.habits, statusFilter, categoryFilter]);

  const openCreate = () => {
    setEditingHabit(undefined);
    setModalOpen(true);
  };

  const openEdit = (habit: Habit) => {
    setEditingHabit(habit);
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Habit status filter">
          {(['active', 'paused', 'archived', 'all'] as StatusFilter[]).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={statusFilter === tab}
              onClick={() => setStatusFilter(tab)}
              className={[
                'rounded-xl px-3.5 py-1.5 text-xs font-medium capitalize transition-colors lifeos-focus cursor-pointer',
                statusFilter === tab
                  ? 'bg-sky-500 text-slate-950 font-semibold'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
              ].join(' ')}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter habits by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)] lifeos-focus"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
          <Button size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={openCreate}>
            New Habit
          </Button>
        </div>
      </div>

      {/* Habit List */}
      {filteredHabits.length === 0 ? (
        <EmptyState
          icon={<CheckSquare className="h-6 w-6" />}
          title="No habits in this view"
          description="Create a customizable habit with its own schedule, icon, color, and XP/coin rewards."
          action={
            <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openCreate}>
              Create Your First Habit
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredHabits.map((habit) => {
            const isCompletedToday = completedTodaySet.has(habit.habitId);
            const isScheduledToday = isHabitScheduledOnDate(habit, todayKey);
            const currentStreak = state.progress.currentStreaks[habit.habitId] ?? 0;
            const longestStreak = state.progress.longestStreaks[habit.habitId] ?? 0;
            const totalCompletions = state.habitCompletions.filter(
              (c) =>
                c.habitId === habit.habitId &&
                c.completionStatus === 'completed',
            ).length;

            return (
              <SurfaceCard
                key={habit.habitId}
                interactive
                className="flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border"
                      style={{
                        backgroundColor: `${habit.color}22`,
                        borderColor: `${habit.color}55`,
                        color: habit.color,
                      }}
                    >
                      <HabitIcon name={habit.customIcon} className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                          {habit.title}
                        </h3>
                        <Badge tone="neutral">{habit.category}</Badge>
                        {habit.status !== 'active' && (
                          <Badge tone="amber">{habit.status}</Badge>
                        )}
                      </div>
                      {habit.description && (
                        <p className="mt-1 text-xs text-[var(--text-secondary)]">
                          {habit.description}
                        </p>
                      )}
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
                        <span>{describeSchedule(habit)}</span>
                        <span className="capitalize">· {habit.difficulty}</span>
                        {habit.reminderTime && <span>· Alarm {habit.reminderTime}</span>}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Per-habit metrics & rewards */}
                <div className="grid grid-cols-4 gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 px-3 py-2 text-center text-xs">
                  <div>
                    <div className="text-[var(--text-muted)]">Streak</div>
                    <div className="font-display font-bold inline-flex items-center gap-1">
                      <Flame className="h-3 w-3 text-orange-400" />
                      {currentStreak}d
                    </div>
                  </div>
                  <div>
                    <div className="text-[var(--text-muted)]">Best</div>
                    <div className="font-display font-bold">{longestStreak}d</div>
                  </div>
                  <div>
                    <div className="text-[var(--text-muted)]">Done</div>
                    <div className="font-display font-bold">{totalCompletions}</div>
                  </div>
                  <div>
                    <div className="text-[var(--text-muted)]">Reward</div>
                    <div className="font-display font-bold inline-flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-0.5 text-sky-400">
                        <Zap className="h-3 w-3" />
                        {habit.xpValue}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-amber-400">
                        <Coins className="h-3 w-3" />
                        {habit.coinValue}
                      </span>
                    </div>
                  </div>
                </div>

                {habit.notes && (
                  <p className="text-xs italic text-[var(--text-secondary)]">
                    Note: {habit.notes}
                  </p>
                )}

                {/* Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                  {habit.status === 'active' ? (
                    <Button
                      size="sm"
                      variant={isCompletedToday ? 'secondary' : 'primary'}
                      leftIcon={
                        isCompletedToday ? (
                          <Undo2 className="h-3.5 w-3.5" />
                        ) : (
                          <Check className="h-3.5 w-3.5" />
                        )
                      }
                      onClick={() => toggleHabitCompletion(habit.habitId)}
                    >
                      {isCompletedToday
                        ? 'Undo Today'
                        : isScheduledToday
                          ? 'Complete Today'
                          : 'Complete Bonus'}
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="secondary"
                      leftIcon={<Play className="h-3.5 w-3.5" />}
                      onClick={() => setHabitStatus(habit.habitId, 'active')}
                    >
                      Activate
                    </Button>
                  )}

                  <div className="flex flex-wrap items-center gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      leftIcon={<SlidersHorizontal className="h-3.5 w-3.5" />}
                      onClick={() => openEdit(habit)}
                    >
                      Customize
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={`Duplicate ${habit.title}`}
                      onClick={() => duplicateHabit(habit.habitId)}
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </Button>
                    {habit.status === 'active' && (
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label={`Pause ${habit.title}`}
                        onClick={() => setHabitStatus(habit.habitId, 'paused')}
                      >
                        <Pause className="h-3.5 w-3.5" />
                      </Button>
                    )}
                    {habit.status !== 'archived' && (
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label={`Archive ${habit.title}`}
                        onClick={() => setHabitStatus(habit.habitId, 'archived')}
                      >
                        <Archive className="h-3.5 w-3.5" />
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="danger"
                      aria-label={`Delete ${habit.title}`}
                      onClick={() => deleteHabit(habit.habitId)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </SurfaceCard>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <HabitFormModal
          initialHabit={editingHabit}
          onClose={() => setModalOpen(false)}
          onSave={(data) => {
            if (editingHabit) {
              updateHabit(editingHabit.habitId, data);
            } else {
              addHabit(data);
            }
          }}
        />
      )}
    </div>
  );
}
