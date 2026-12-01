import React, { useMemo, useState } from 'react';
import { Activity, Flame, Plus, Settings2, Trash2 } from 'lucide-react';
import { useLifeOS } from '../store/LifeOSContext';
import { DEFAULT_FITNESS_TYPES } from '../store/seed';
import { SurfaceCard } from '../components/ui/SurfaceCard';
import { Button } from '../components/ui/Button';
import { Input, Select } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { ModuleTabs } from '../components/ui/ModuleTabs';
import { EmptyState } from '../components/ui/EmptyState';
import { addDaysToDateKey } from '../utils/dates';

type FitnessTab = 'tracker' | 'settings';

export function FitnessPage() {
  const {
    state,
    todayKey,
    addFitnessRecord,
    deleteFitnessRecord,
    addCustomFitnessType,
    updatePreferences,
  } = useLifeOS();
  const prefs = state.user.preferences;

  const [activeTab, setActiveTab] = useState<FitnessTab>('tracker');
  const activityTypes = useMemo(
    () =>
      Array.from(
        new Set([...DEFAULT_FITNESS_TYPES, ...prefs.customFitnessTypes]),
      ),
    [prefs.customFitnessTypes],
  );

  const [category, setCategory] = useState<string>(activityTypes[0]);
  const [exerciseName, setExerciseName] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('30');
  const [date, setDate] = useState(todayKey);
  const [notes, setNotes] = useState('');
  const [newActivityType, setNewActivityType] = useState('');

  const metrics = useMemo(() => {
    const weekStart = addDaysToDateKey(todayKey, -6);
    const todayMin = state.fitnessRecords
      .filter((r) => r.date === todayKey)
      .reduce((sum, r) => sum + r.durationMinutes, 0);
    const weekMin = state.fitnessRecords
      .filter((r) => r.date >= weekStart && r.date <= todayKey)
      .reduce((sum, r) => sum + r.durationMinutes, 0);
    return {
      todayMin,
      weekMin,
      streak: state.progress.currentStreaks.fitness ?? 0,
    };
  }, [state.fitnessRecords, todayKey, state.progress.currentStreaks.fitness]);

  const handleLogWorkout = (event: React.FormEvent) => {
    event.preventDefault();
    const mins = Math.max(1, Math.round(Number(durationMinutes) || 0));
    addFitnessRecord({
      exerciseName: exerciseName.trim() || category,
      category,
      durationMinutes: mins,
      date,
      notes: notes.trim() || undefined,
    });
    setExerciseName('');
    setNotes('');
  };

  const handleAddType = () => {
    const clean = newActivityType.trim();
    if (!clean) return;
    addCustomFitnessType(clean);
    setCategory(clean);
    setNewActivityType('');
  };

  return (
    <div className="space-y-6">
      <ModuleTabs
        tabs={[
          { id: 'tracker', label: 'Workout Log', icon: Activity },
          { id: 'settings', label: 'Fitness Settings', icon: Settings2 },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      {activeTab === 'settings' ? (
        <SurfaceCard className="max-w-2xl space-y-5">
          <div>
            <h2 className="font-display text-lg font-bold">
              Fitness Tracker Settings
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Set your personal daily and weekly movement goals and manage custom activity types.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Daily Fitness Target (minutes)"
              type="number"
              min={5}
              max={300}
              step={5}
              value={prefs.dailyFitnessTargetMinutes}
              onChange={(e) =>
                updatePreferences({
                  dailyFitnessTargetMinutes: Math.max(
                    5,
                    Number(e.target.value) || 30,
                  ),
                })
              }
            />
            <Input
              label="Weekly Fitness Target (minutes)"
              type="number"
              min={15}
              max={2000}
              step={15}
              value={prefs.weeklyFitnessTargetMinutes}
              onChange={(e) =>
                updatePreferences({
                  weeklyFitnessTargetMinutes: Math.max(
                    15,
                    Number(e.target.value) || 180,
                  ),
                })
              }
            />
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-4 space-y-3">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              Activity Types
            </div>
            <div className="flex flex-wrap gap-1.5">
              {activityTypes.map((type) => (
                <Badge key={type} tone="neutral">
                  {type}
                </Badge>
              ))}
            </div>
            <div className="flex flex-wrap items-end gap-2">
              <div className="flex-1 min-w-[200px]">
                <Input
                  label="Add Custom Activity Type"
                  placeholder="e.g., Swimming, HIIT, Climbing"
                  value={newActivityType}
                  onChange={(e) => setNewActivityType(e.target.value)}
                />
              </div>
              <Button
                variant="secondary"
                leftIcon={<Plus className="h-4 w-4" />}
                onClick={handleAddType}
              >
                Add Activity
              </Button>
            </div>
          </div>
        </SurfaceCard>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <SurfaceCard>
              <div className="text-xs text-[var(--text-muted)]">Today&apos;s Movement</div>
              <div className="font-display text-2xl font-bold mt-1">
                {metrics.todayMin} / {prefs.dailyFitnessTargetMinutes} min
              </div>
            </SurfaceCard>
            <SurfaceCard>
              <div className="text-xs text-[var(--text-muted)]">Last 7 Days</div>
              <div className="font-display text-2xl font-bold mt-1">
                {metrics.weekMin} / {prefs.weeklyFitnessTargetMinutes} min
              </div>
            </SurfaceCard>
            <SurfaceCard>
              <div className="text-xs text-[var(--text-muted)]">Workout Streak</div>
              <div className="font-display text-2xl font-bold mt-1 inline-flex items-center gap-1.5">
                <Flame className="h-5 w-5 text-orange-400" />
                {metrics.streak}d
              </div>
            </SurfaceCard>
          </div>

          <div className="grid gap-6 lg:grid-cols-5">
            <SurfaceCard className="lg:col-span-2 space-y-4">
              <div>
                <h2 className="font-display text-lg font-bold">Log Workout</h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Manual physical activity tracker.
                </p>
              </div>
              <form onSubmit={handleLogWorkout} className="space-y-4">
                <Select
                  label="Activity Type"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {activityTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </Select>
                <Input
                  label="Workout Name"
                  placeholder={`e.g., Morning ${category}`}
                  value={exerciseName}
                  onChange={(e) => setExerciseName(e.target.value)}
                />
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="Duration (min)"
                    type="number"
                    min={1}
                    max={600}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(e.target.value)}
                    required
                  />
                  <Input
                    label="Date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </div>
                <Input
                  label="Notes (Optional)"
                  placeholder="Sets, distance, or how you felt"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
                <Button type="submit" className="w-full">
                  Save Workout
                </Button>
              </form>
            </SurfaceCard>

            <div className="lg:col-span-3 space-y-3">
              {state.fitnessRecords.length === 0 ? (
                <EmptyState
                  icon={<Activity className="h-6 w-6" />}
                  title="No workouts logged yet"
                  description="Record your first workout to track daily movement, weekly targets, and workout streaks."
                />
              ) : (
                state.fitnessRecords.map((rec) => (
                  <SurfaceCard
                    key={rec.activityId}
                    className="flex items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display font-bold text-[var(--text-primary)]">
                          {rec.exerciseName}
                        </span>
                        <Badge tone="emerald">{rec.durationMinutes} min</Badge>
                        <Badge tone="neutral">{rec.category}</Badge>
                      </div>
                      <div className="text-xs text-[var(--text-secondary)]">
                        {rec.date}
                      </div>
                      {rec.notes && (
                        <p className="text-xs text-[var(--text-muted)]">
                          {rec.notes}
                        </p>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label="Delete workout record"
                      onClick={() => deleteFitnessRecord(rec.activityId)}
                    >
                      <Trash2 className="h-4 w-4 text-rose-400" />
                    </Button>
                  </SurfaceCard>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
