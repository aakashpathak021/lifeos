import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Clock,
  Sparkles,
  Trash2,
  Undo2,
  Wrench,
} from 'lucide-react';
import { useLifeOS } from '../store/LifeOSContext';
import { SurfaceCard } from '../components/ui/SurfaceCard';
import { Button } from '../components/ui/Button';
import { Input, Select } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { WEEKDAY_SHORT, getWeekdayFromDateKey } from '../utils/dates';

function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function minutesToTime(total: number): string {
  const clamped = ((total % 1440) + 1440) % 1440;
  const h = Math.floor(clamped / 60)
    .toString()
    .padStart(2, '0');
  const m = (clamped % 60).toString().padStart(2, '0');
  return `${h}:${m}`;
}

export function RoutinePage() {
  const {
    state,
    todayKey,
    addRoutineActivity,
    updateRoutineActivity,
    deleteRoutineActivity,
    toggleRoutineCompletion,
    loadStarterRoutine,
  } = useLifeOS();

  const [title, setTitle] = useState('');
  const [time, setTime] = useState('08:00');
  const [durationMinutes, setDurationMinutes] = useState('45');
  const [repeatDays, setRepeatDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [associatedHabitId, setAssociatedHabitId] = useState('');

  const todayWeekday = getWeekdayFromDateKey(todayKey);

  const sortedBlocks = useMemo(() => {
    return [...state.routineActivities].sort(
      (a, b) => timeToMinutes(a.time) - timeToMinutes(b.time),
    );
  }, [state.routineActivities]);

  // Detect overlapping time blocks on shared weekdays
  const conflicts = useMemo(() => {
    const map = new Map<string, string>(); // routineId -> suggested non-overlapping start HH:mm
    for (let i = 1; i < sortedBlocks.length; i++) {
      const prev = sortedBlocks[i - 1];
      const curr = sortedBlocks[i];
      const sharesDay = prev.repeatDays.some((d) => curr.repeatDays.includes(d));
      if (!sharesDay) continue;
      const prevEnd = timeToMinutes(prev.time) + prev.durationMinutes;
      const currStart = timeToMinutes(curr.time);
      if (currStart < prevEnd) {
        map.set(curr.routineId, minutesToTime(prevEnd));
      }
    }
    return map;
  }, [sortedBlocks]);

  const toggleDay = (dayIdx: number) => {
    setRepeatDays((prev) =>
      prev.includes(dayIdx)
        ? prev.length > 1
          ? prev.filter((d) => d !== dayIdx)
          : prev
        : [...prev, dayIdx].sort((a, b) => a - b),
    );
  };

  const handleAdd = (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return;
    addRoutineActivity({
      title: title.trim(),
      time,
      durationMinutes: Math.max(5, Math.round(Number(durationMinutes) || 30)),
      repeatDays,
      associatedHabitId: associatedHabitId || undefined,
    });
    setTitle('');
  };

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      {/* Add Routine Block */}
      <SurfaceCard className="lg:col-span-2 space-y-4 self-start">
        <div>
          <h2 className="font-display text-lg font-bold">Add Routine Block</h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Build your personal timeline with automatic overlap detection.
          </p>
        </div>

        <form onSubmit={handleAdd} className="space-y-3.5">
          <Input
            label="Activity Name"
            placeholder="e.g., Morning Study, Gym, Dinner"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Start Time"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              required
            />
            <Input
              label="Duration (min)"
              type="number"
              min={5}
              max={480}
              step={5}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(e.target.value)}
              required
            />
          </div>

          <div>
            <div className="mb-1.5 text-xs font-medium text-[var(--text-secondary)]">
              Repeat Days
            </div>
            <div className="flex flex-wrap gap-1.5">
              {WEEKDAY_SHORT.map((day, idx) => {
                const active = repeatDays.includes(idx);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(idx)}
                    className={[
                      'rounded-lg border px-2.5 py-1 text-xs font-medium lifeos-focus cursor-pointer',
                      active
                        ? 'border-sky-400 bg-sky-500/20 text-sky-400'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40 text-[var(--text-secondary)]',
                    ].join(' ')}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          {state.habits.length > 0 && (
            <Select
              label="Link Habit (Optional)"
              value={associatedHabitId}
              onChange={(e) => setAssociatedHabitId(e.target.value)}
            >
              <option value="">None</option>
              {state.habits
                .filter((h) => h.status === 'active')
                .map((h) => (
                  <option key={h.habitId} value={h.habitId}>
                    {h.title}
                  </option>
                ))}
            </Select>
          )}

          <Button type="submit" className="w-full">
            Add to Timeline
          </Button>
        </form>
      </SurfaceCard>

      {/* Timeline */}
      <div className="lg:col-span-3 space-y-3">
        {sortedBlocks.length === 0 ? (
          <EmptyState
            icon={<Clock className="h-6 w-6" />}
            title="Your daily timeline is empty"
            description="Add your own time blocks or load a balanced student starter routine to customize."
            action={
              <Button
                variant="secondary"
                leftIcon={<Sparkles className="h-4 w-4" />}
                onClick={loadStarterRoutine}
              >
                Load Student Starter Routine
              </Button>
            }
          />
        ) : (
          sortedBlocks.map((block) => {
            const endTime = minutesToTime(
              timeToMinutes(block.time) + block.durationMinutes,
            );
            const suggestedStart = conflicts.get(block.routineId);
            const isToday = block.repeatDays.includes(todayWeekday);
            const isDone = block.completedDates.includes(todayKey);

            return (
              <SurfaceCard key={block.routineId} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 px-3 py-1.5 text-center">
                      <div className="font-display text-sm font-bold text-sky-400">
                        {block.time}
                      </div>
                      <div className="text-[10px] text-[var(--text-muted)]">
                        {endTime}
                      </div>
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={[
                            'font-display font-bold',
                            isDone
                              ? 'line-through text-[var(--text-muted)]'
                              : 'text-[var(--text-primary)]',
                          ].join(' ')}
                        >
                          {block.title}
                        </span>
                        <Badge tone="neutral">{block.durationMinutes} min</Badge>
                      </div>
                      <div className="text-xs text-[var(--text-muted)] mt-0.5">
                        {block.repeatDays.length === 7
                          ? 'Every day'
                          : block.repeatDays
                              .map((d) => WEEKDAY_SHORT[d])
                              .join(', ')}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {isToday && (
                      <Button
                        size="sm"
                        variant={isDone ? 'secondary' : 'primary'}
                        leftIcon={
                          isDone ? (
                            <Undo2 className="h-3.5 w-3.5" />
                          ) : (
                            <Check className="h-3.5 w-3.5" />
                          )
                        }
                        onClick={() => toggleRoutineCompletion(block.routineId)}
                      >
                        {isDone ? 'Undo' : 'Done'}
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={`Delete ${block.title}`}
                      onClick={() => deleteRoutineActivity(block.routineId)}
                    >
                      <Trash2 className="h-4 w-4 text-rose-400" />
                    </Button>
                  </div>
                </div>

                {suggestedStart && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-400">
                    <span className="inline-flex items-center gap-1.5">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                      Overlaps previous block. Move start to {suggestedStart}?
                    </span>
                    <Button
                      size="sm"
                      variant="secondary"
                      leftIcon={<Wrench className="h-3 w-3" />}
                      onClick={() =>
                        updateRoutineActivity(block.routineId, {
                          time: suggestedStart,
                        })
                      }
                    >
                      Fix Conflict
                    </Button>
                  </div>
                )}
              </SurfaceCard>
            );
          })
        )}
      </div>
    </div>
  );
}
