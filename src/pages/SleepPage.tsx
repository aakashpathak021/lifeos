import React, { useMemo, useState } from 'react';
import { Flame, Moon, Settings2, Trash2 } from 'lucide-react';
import type { SleepQuality } from '../types/lifeos';
import { useLifeOS } from '../store/LifeOSContext';
import { SurfaceCard } from '../components/ui/SurfaceCard';
import { Button } from '../components/ui/Button';
import { Input, Select, Toggle } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { ModuleTabs } from '../components/ui/ModuleTabs';
import {
  calculateSleepDurationMinutes,
  formatMinutesAsHours,
} from '../utils/dates';

type SleepTab = 'tracker' | 'settings';

const QUALITY_TONES: Record<SleepQuality, 'emerald' | 'sky' | 'amber' | 'rose'> = {
  Excellent: 'emerald',
  Good: 'sky',
  Average: 'amber',
  Poor: 'rose',
};

export function SleepPage() {
  const { state, todayKey, addSleepRecord, deleteSleepRecord, updatePreferences } =
    useLifeOS();
  const prefs = state.user.preferences;

  const [activeTab, setActiveTab] = useState<SleepTab>('tracker');
  const [date, setDate] = useState(todayKey);
  const [bedtime, setBedtime] = useState(prefs.targetBedtime);
  const [wakeupTime, setWakeupTime] = useState(prefs.targetWakeupTime);
  const [sleepQuality, setSleepQuality] = useState<SleepQuality>('Good');
  const [notes, setNotes] = useState('');

  const previewDuration = calculateSleepDurationMinutes(bedtime, wakeupTime);

  const stats = useMemo(() => {
    const count = state.sleepRecords.length;
    const avgMinutes =
      count > 0
        ? Math.round(
          state.sleepRecords.reduce((sum, r) => sum + r.durationMinutes, 0) /
          count,
        )
        : 0;
    const goalMinutes = prefs.sleepGoalHours * 60;
    const goalHits = state.sleepRecords.filter(
      (r) => r.durationMinutes >= goalMinutes,
    ).length;
    return {
      count,
      avgMinutes,
      goalRate: count > 0 ? Math.round((goalHits / count) * 100) : 0,
      streak: state.progress.currentStreaks.sleep ?? 0,
    };
  }, [state.sleepRecords, prefs.sleepGoalHours, state.progress.currentStreaks.sleep]);

  const handleLogSleep = (event: React.FormEvent) => {
    event.preventDefault();
    const durationMinutes = calculateSleepDurationMinutes(bedtime, wakeupTime);
    if (durationMinutes <= 0) return;
    addSleepRecord({
      bedtime,
      wakeupTime,
      durationMinutes,
      sleepQuality,
      date,
      notes: notes.trim() || undefined,
    });
    setNotes('');
  };

  return (
    <div className="space-y-6">
      <ModuleTabs
        tabs={[
          { id: 'tracker', label: 'Sleep Log & Schedule', icon: Moon },
          { id: 'settings', label: 'Sleep Settings', icon: Settings2 },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      {activeTab === 'settings' ? (
        <SurfaceCard className="max-w-2xl space-y-5">
          <div>
            <h2 className="font-display text-lg font-bold">
              Sleep Module Settings
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Customize your personal sleep window, goal duration, and wind-down reminders independently.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Target Bedtime"
              type="time"
              value={prefs.targetBedtime}
              onChange={(e) => updatePreferences({ targetBedtime: e.target.value })}
            />
            <Input
              label="Target Wake-up Time"
              type="time"
              value={prefs.targetWakeupTime}
              onChange={(e) =>
                updatePreferences({ targetWakeupTime: e.target.value })
              }
            />
            <Input
              label="Sleep Duration Goal (hours)"
              type="number"
              min={4}
              max={14}
              step={0.5}
              value={prefs.sleepGoalHours}
              onChange={(e) =>
                updatePreferences({
                  sleepGoalHours: Math.min(14, Math.max(4, Number(e.target.value) || 8)),
                })
              }
            />
            <Input
              label="Wind-down Reminder (minutes before bedtime)"
              type="number"
              min={5}
              max={120}
              step={5}
              value={prefs.sleepWindDownMinutes}
              onChange={(e) =>
                updatePreferences({
                  sleepWindDownMinutes: Math.max(5, Number(e.target.value) || 30),
                })
              }
            />
          </div>

          <Toggle
            label="Bedtime & Wind-down Reminders"
            description={`Notify ${prefs.sleepWindDownMinutes} min before ${prefs.targetBedtime} when notifications are enabled`}
            checked={prefs.sleepRemindersEnabled}
            onChange={(checked) =>
              updatePreferences({ sleepRemindersEnabled: checked })
            }
          />
        </SurfaceCard>
      ) : (
        <>
          {/* Summary cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <SurfaceCard>
              <div className="text-xs text-[var(--text-muted)]">Average Duration</div>
              <div className="font-display text-2xl font-bold mt-1">
                {stats.count > 0 ? formatMinutesAsHours(stats.avgMinutes) : '—'}
              </div>
            </SurfaceCard>
            <SurfaceCard>
              <div className="text-xs text-[var(--text-muted)]">Sleep Goal Hit Rate</div>
              <div className="font-display text-2xl font-bold mt-1">
                {stats.count > 0 ? `${stats.goalRate}%` : '—'}
              </div>
            </SurfaceCard>
            <SurfaceCard>
              <div className="text-xs text-[var(--text-muted)]">Sleep Streak</div>
              <div className="font-display text-2xl font-bold mt-1 inline-flex items-center gap-1.5">
                <Flame className="h-5 w-5 text-orange-400" />
                {stats.streak}d
              </div>
            </SurfaceCard>
            <SurfaceCard>
              <div className="text-xs text-[var(--text-muted)]">Logged Nights</div>
              <div className="font-display text-2xl font-bold mt-1">
                {stats.count}
              </div>
            </SurfaceCard>
          </div>

          <div className="grid gap-6 lg:grid-cols-5">
            {/* Sleep entry form */}
            <SurfaceCard className="lg:col-span-2 space-y-4">
              <div>
                <h2 className="font-display text-lg font-bold">Log Sleep</h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Sleep records are user-entered unless a supported device integration is added later.
                </p>
              </div>

              <form onSubmit={handleLogSleep} className="space-y-4">
                <Input
                  label="Wake-up Calendar Date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="Bedtime"
                    type="time"
                    value={bedtime}
                    onChange={(e) => setBedtime(e.target.value)}
                    required
                  />
                  <Input
                    label="Wake-up Time"
                    type="time"
                    value={wakeupTime}
                    onChange={(e) => setWakeupTime(e.target.value)}
                    required
                  />
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 px-3.5 py-2.5 text-xs flex justify-between">
                  <span className="text-[var(--text-secondary)]">Calculated Duration</span>
                  <span className="font-display font-bold text-[var(--text-primary)]">
                    {formatMinutesAsHours(previewDuration)} (Target {prefs.sleepGoalHours}h)
                  </span>
                </div>
                <Select
                  label="Sleep Quality"
                  value={sleepQuality}
                  onChange={(e) => setSleepQuality(e.target.value as SleepQuality)}
                >
                  <option value="Excellent">Excellent</option>
                  <option value="Good">Good</option>
                  <option value="Average">Average</option>
                  <option value="Poor">Poor</option>
                </Select>
                <Input
                  label="Notes (Optional)"
                  placeholder="Energy on waking, late caffeine, etc."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
                <Button type="submit" className="w-full">
                  Save Sleep Entry
                </Button>
              </form>
            </SurfaceCard>

            {/* Sleep history */}
            <div className="lg:col-span-3 space-y-3">
              {state.sleepRecords.length === 0 ? (
                <EmptyState
                  icon={<Moon className="h-6 w-6" />}
                  title="No sleep records yet"
                  description="Log your bedtime and wake-up time to start tracking sleep duration and schedule consistency."
                />
              ) : (
                state.sleepRecords.map((rec) => {
                  const metGoal = rec.durationMinutes >= prefs.sleepGoalHours * 60;
                  return (
                    <SurfaceCard
                      key={rec.sleepId}
                      className="flex items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display font-bold text-[var(--text-primary)]">
                            {rec.date}
                          </span>
                          <Badge tone={QUALITY_TONES[rec.sleepQuality]}>
                            {rec.sleepQuality}
                          </Badge>
                          {metGoal && <Badge tone="emerald">Goal Met</Badge>}
                        </div>
                        <div className="text-xs text-[var(--text-secondary)]">
                          {rec.bedtime} → {rec.wakeupTime} ·{' '}
                          <strong className="text-[var(--text-primary)]">
                            {formatMinutesAsHours(rec.durationMinutes)}
                          </strong>
                        </div>
                        {rec.notes && (
                          <p className="text-xs text-[var(--text-muted)]">
                            {rec.notes}
                          </p>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Delete sleep record ${rec.date}`}
                        onClick={() => deleteSleepRecord(rec.sleepId)}
                      >
                        <Trash2 className="h-4 w-4 text-rose-400" />
                      </Button>
                    </SurfaceCard>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
