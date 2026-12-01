import React, { useMemo, useState } from 'react';
import { Check, NotebookPen, Sparkles, Trash2 } from 'lucide-react';
import type { JournalEntry } from '../types/lifeos';
import { useLifeOS } from '../store/LifeOSContext';
import { SurfaceCard } from '../components/ui/SurfaceCard';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { formatMinutesAsHours, formatWaterAmount } from '../utils/dates';

const MOODS: JournalEntry['mood'][] = [
  'Energized',
  'Focused',
  'Calm',
  'Tired',
  'Stressed',
];

export function JournalPage() {
  const { state, todayKey, upsertJournalEntry, deleteJournalEntry } = useLifeOS();
  const [selectedDate, setSelectedDate] = useState(todayKey);

  const existing = useMemo(
    () => state.journalEntries.find((j) => j.date === selectedDate),
    [state.journalEntries, selectedDate],
  );

  const [mood, setMood] = useState<JournalEntry['mood']>(
    existing?.mood ?? 'Focused',
  );
  const [achievements, setAchievements] = useState(existing?.achievements ?? '');
  const [wentWell, setWentWell] = useState(existing?.wentWell ?? '');
  const [improveTomorrow, setImproveTomorrow] = useState(
    existing?.improveTomorrow ?? '',
  );
  const [content, setContent] = useState(existing?.content ?? '');
  const [savedToast, setSavedToast] = useState(false);

  const loadDate = (dateStr: string) => {
    setSelectedDate(dateStr);
    const found = state.journalEntries.find((j) => j.date === dateStr);
    setMood(found?.mood ?? 'Focused');
    setAchievements(found?.achievements ?? '');
    setWentWell(found?.wentWell ?? '');
    setImproveTomorrow(found?.improveTomorrow ?? '');
    setContent(found?.content ?? '');
  };

  const handleAutoFillSummary = () => {
    const completedHabits = state.habitCompletions.filter(
      (c) => c.completionDate === selectedDate && c.completionStatus === 'completed',
    ).length;
    const studyMin = state.studySessions
      .filter((s) => s.date === selectedDate)
      .reduce((sum, s) => sum + s.durationMinutes, 0);
    const fitnessMin = state.fitnessRecords
      .filter((f) => f.date === selectedDate)
      .reduce((sum, f) => sum + f.durationMinutes, 0);
    const waterMl = state.waterRecords
      .filter((w) => w.date === selectedDate)
      .reduce((sum, w) => sum + w.amountMl, 0);

    const parts = [
      `${completedHabits} habits completed`,
      studyMin > 0 ? `${formatMinutesAsHours(studyMin)} studied` : null,
      fitnessMin > 0 ? `${fitnessMin} min workout` : null,
      waterMl > 0
        ? `${formatWaterAmount(waterMl, state.user.preferences.waterUnit)} water`
        : null,
    ].filter(Boolean);

    setAchievements(parts.join(' · '));
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    upsertJournalEntry({
      date: selectedDate,
      mood,
      achievements: achievements.trim(),
      wentWell: wentWell.trim(),
      improveTomorrow: improveTomorrow.trim(),
      content: content.trim(),
    });
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2000);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <SurfaceCard className="lg:col-span-3 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold">Daily Reflection</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Private daily check-in saved locally on your device.
            </p>
          </div>
          <Button
            size="sm"
            variant="secondary"
            leftIcon={<Sparkles className="h-3.5 w-3.5 text-sky-400" />}
            onClick={handleAutoFillSummary}
          >
            Auto-Fill Day Wins
          </Button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Entry Date"
              type="date"
              value={selectedDate}
              onChange={(e) => loadDate(e.target.value)}
              required
            />
            <div>
              <div className="mb-1.5 text-xs font-medium text-[var(--text-secondary)]">
                Mood
              </div>
              <div className="flex flex-wrap gap-1.5">
                {MOODS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMood(m)}
                    className={[
                      'rounded-lg border px-2.5 py-1 text-xs font-medium lifeos-focus cursor-pointer',
                      mood === m
                        ? 'border-sky-400 bg-sky-500/20 text-sky-400'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40 text-[var(--text-secondary)]',
                    ].join(' ')}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <Input
            label="Today's Wins & Achievements"
            placeholder="What did you accomplish today?"
            value={achievements}
            onChange={(e) => setAchievements(e.target.value)}
          />
          <Input
            label="What Went Well"
            placeholder="Focus block, workout energy, good sleep..."
            value={wentWell}
            onChange={(e) => setWentWell(e.target.value)}
          />
          <Input
            label="What to Improve Tomorrow"
            placeholder="One small adjustment for tomorrow"
            value={improveTomorrow}
            onChange={(e) => setImproveTomorrow(e.target.value)}
          />

          <div className="space-y-1.5">
            <label
              htmlFor="journal-notes"
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              Personal Notes
            </label>
            <textarea
              id="journal-notes"
              rows={4}
              placeholder="Write freely about your day, classes, or mindset..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] lifeos-focus"
            />
          </div>

          <div className="flex items-center gap-3">
            <Button type="submit">Save Journal Entry</Button>
            {savedToast && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-500">
                <Check className="h-4 w-4" />
                Saved
              </span>
            )}
          </div>
        </form>
      </SurfaceCard>

      {/* Past Entries */}
      <div className="lg:col-span-2 space-y-3">
        <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[var(--text-muted)]">
          Past Entries ({state.journalEntries.length})
        </h3>
        {state.journalEntries.length === 0 ? (
          <EmptyState
            icon={<NotebookPen className="h-6 w-6" />}
            title="No entries yet"
            description="Save your first reflection to build a private history."
          />
        ) : (
          [...state.journalEntries]
            .sort((a, b) => b.date.localeCompare(a.date))
            .map((entry) => (
              <SurfaceCard
                key={entry.entryId}
                interactive
                onClick={() => loadDate(entry.date)}
                className="space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm font-bold">
                      {entry.date}
                    </span>
                    <Badge tone="indigo">{entry.mood}</Badge>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={`Delete journal ${entry.date}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteJournalEntry(entry.entryId);
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-rose-400" />
                  </Button>
                </div>
                {entry.achievements && (
                  <p className="text-xs text-[var(--text-secondary)] line-clamp-2">
                    {entry.achievements}
                  </p>
                )}
              </SurfaceCard>
            ))
        )}
      </div>
    </div>
  );
}
