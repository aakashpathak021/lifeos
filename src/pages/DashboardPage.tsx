import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  BookOpen,
  Check,
  Clock,
  Coins,
  Droplets,
  Flame,
  GraduationCap,
  Moon,
  Plus,
  Trophy,
  Undo2,
  Zap,
} from 'lucide-react';
import { SurfaceCard } from '../components/ui/SurfaceCard';
import { ProgressRing } from '../components/ui/ProgressRing';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { SectionHeader } from '../components/ui/SectionHeader';
import { HabitIcon } from '../components/ui/HabitIcon';
import { useLifeOS } from '../store/LifeOSContext';
import {
  formatMinutesAsHours,
  formatWaterAmount,
  getWeekdayFromDateKey,
} from '../utils/dates';
import { isHabitScheduledOnDate } from '../utils/streaks';

function getGreeting(timeZone: string): string {
  try {
    const hour = Number(
      new Intl.DateTimeFormat('en-US', {
        timeZone,
        hour: 'numeric',
        hour12: false,
      }).format(new Date()),
    );
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  } catch {
    return 'Welcome back';
  }
}

export function DashboardPage() {
  const { state, todayKey, levelInfo, toggleHabitCompletion } = useLifeOS();
  const greeting = getGreeting(state.user.timezone);
  const prefs = state.user.preferences;

  const metrics = useMemo(() => {
    const activeHabits = state.habits.filter((h) => h.status === 'active');
    const scheduledToday = activeHabits.filter((h) =>
      isHabitScheduledOnDate(h, todayKey),
    );
    const completedTodayIds = new Set(
      state.habitCompletions
        .filter(
          (c) =>
            c.completionDate === todayKey && c.completionStatus === 'completed',
        )
        .map((c) => c.habitId),
    );
    const completedHabits = scheduledToday.filter((h) =>
      completedTodayIds.has(h.habitId),
    ).length;
    const totalHabits = scheduledToday.length;
    const progressPercent =
      totalHabits > 0 ? Math.round((completedHabits / totalHabits) * 100) : 0;

    const waterTodayMl = state.waterRecords
      .filter((w) => w.date === todayKey)
      .reduce((sum, w) => sum + w.amountMl, 0);

    const studyTodayMin = state.studySessions
      .filter((s) => s.date === todayKey)
      .reduce((sum, s) => sum + s.durationMinutes, 0);

    const fitnessTodayMin = state.fitnessRecords
      .filter((f) => f.date === todayKey)
      .reduce((sum, f) => sum + f.durationMinutes, 0);

    const latestSleep = state.sleepRecords.find((s) => s.date === todayKey);

    const bestStreak = Math.max(
      0,
      ...Object.values(state.progress.longestStreaks),
    );
    const overallStreak = state.progress.currentStreaks.overall ?? 0;

    const todayWeekday = getWeekdayFromDateKey(todayKey);
    const nextRoutine = [...state.routineActivities]
      .filter(
        (r) =>
          r.repeatDays.includes(todayWeekday) &&
          !r.completedDates.includes(todayKey),
      )
      .sort((a, b) => a.time.localeCompare(b.time))[0];

    const nextExam = [...state.examDeadlines]
      .filter((e) => !e.completed && e.dueDate >= todayKey)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];

    const dueReviews = state.studySessions.filter(
      (s) => s.needsReview && s.nextReviewDate && s.nextReviewDate <= todayKey,
    ).length;

    return {
      scheduledToday,
      completedTodayIds,
      totalHabits,
      completedHabits,
      remainingHabits: Math.max(0, totalHabits - completedHabits),
      progressPercent,
      waterTodayMl,
      studyTodayMin,
      fitnessTodayMin,
      latestSleep,
      bestStreak,
      overallStreak,
      nextRoutine,
      nextExam,
      dueReviews,
    };
  }, [state, todayKey]);

  return (
    <div className="space-y-6">
      {/* Hero overview row */}
      <div className="grid gap-6 lg:grid-cols-3">
        <SurfaceCard interactive className="lg:col-span-2 flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                {greeting}, {state.user.name}
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                {metrics.totalHabits > 0
                  ? `${metrics.completedHabits} of ${metrics.totalHabits} scheduled habits completed today.`
                  : 'Create your first habit or log a tracker session to build momentum.'}
              </p>
            </div>

            <div className="shrink-0 self-start sm:self-center">
              <ProgressRing
                value={metrics.progressPercent}
                label={`${metrics.progressPercent}%`}
                sublabel={`${metrics.completedHabits}/${metrics.totalHabits}`}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 border-t border-[var(--border-subtle)] pt-4">
            <div>
              <div className="text-xs text-[var(--text-muted)]">Scheduled</div>
              <div className="font-display text-xl font-bold text-[var(--text-primary)]">
                {metrics.totalHabits}
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)]">Completed</div>
              <div className="font-display text-xl font-bold text-emerald-500">
                {metrics.completedHabits}
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)]">Remaining</div>
              <div className="font-display text-xl font-bold text-[var(--text-primary)]">
                {metrics.remainingHabits}
              </div>
            </div>
          </div>
        </SurfaceCard>

        {/* Standing card */}
        <SurfaceCard interactive className="flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Level {levelInfo.level}
              </div>
              <div className="font-display text-xl font-bold text-[var(--text-primary)]">
                {levelInfo.name}
              </div>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
              <Trophy className="h-5 w-5" />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1">
                <Zap className="h-3.5 w-3.5 text-sky-400" />
                {state.progress.totalXP} XP
              </span>
              <span>
                {levelInfo.nextLevelMinXP !== null
                  ? `${levelInfo.nextLevelMinXP - state.progress.totalXP} XP left`
                  : 'Max Level'}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-300/40 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-indigo-500 transition-all duration-300"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 p-3 text-center">
            <div>
              <div className="flex items-center justify-center gap-1 text-xs text-[var(--text-muted)]">
                <Flame className="h-3.5 w-3.5 text-orange-400" /> Streak
              </div>
              <div className="font-display text-base font-bold">
                {metrics.overallStreak}d
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)]">Best</div>
              <div className="font-display text-base font-bold">
                {metrics.bestStreak}d
              </div>
            </div>
            <div>
              <div className="flex items-center justify-center gap-1 text-xs text-[var(--text-muted)]">
                <Coins className="h-3.5 w-3.5 text-amber-400" /> Coins
              </div>
              <div className="font-display text-base font-bold">
                {state.progress.coins}
              </div>
            </div>
          </div>
        </SurfaceCard>
      </div>

      {/* Today's Quick Habit Check-in */}
      <SectionHeader
        title="Today's Habits"
        action={
          <Link to="/habits">
            <Button variant="secondary" size="sm" leftIcon={<Plus className="h-3.5 w-3.5" />}>
              Manage Habits
            </Button>
          </Link>
        }
      />

      {metrics.scheduledToday.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {metrics.scheduledToday.map((habit) => {
            const done = metrics.completedTodayIds.has(habit.habitId);
            return (
              <SurfaceCard
                key={habit.habitId}
                className="flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border"
                    style={{
                      backgroundColor: `${habit.color}22`,
                      borderColor: `${habit.color}55`,
                      color: habit.color,
                    }}
                  >
                    <HabitIcon name={habit.customIcon} className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate font-display text-sm font-bold">
                      {habit.title}
                    </div>
                    <div className="text-xs text-[var(--text-muted)]">
                      +{habit.xpValue} XP · +{habit.coinValue} coins
                    </div>
                  </div>
                </div>

                <Button
                  size="sm"
                  variant={done ? 'secondary' : 'primary'}
                  leftIcon={
                    done ? (
                      <Undo2 className="h-3.5 w-3.5" />
                    ) : (
                      <Check className="h-3.5 w-3.5" />
                    )
                  }
                  onClick={() => toggleHabitCompletion(habit.habitId)}
                >
                  {done ? 'Undo' : 'Done'}
                </Button>
              </SurfaceCard>
            );
          })}
        </div>
      )}

      {/* Daily Trackers */}
      <SectionHeader title="Daily Trackers" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link to="/sleep" className="block">
          <SurfaceCard interactive className="h-full space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[var(--text-secondary)]">
                Sleep
              </span>
              <Moon className="h-4 w-4 text-indigo-400" />
            </div>
            <div className="font-display text-2xl font-bold">
              {metrics.latestSleep
                ? formatMinutesAsHours(metrics.latestSleep.durationMinutes)
                : '—'}
            </div>
            <div className="text-xs text-[var(--text-muted)]">
              Goal: {prefs.sleepGoalHours}h
            </div>
          </SurfaceCard>
        </Link>

        <Link to="/study" className="block">
          <SurfaceCard interactive className="h-full space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[var(--text-secondary)]">
                Study
              </span>
              <BookOpen className="h-4 w-4 text-sky-400" />
            </div>
            <div className="font-display text-2xl font-bold">
              {formatMinutesAsHours(metrics.studyTodayMin)}
            </div>
            <div className="text-xs text-[var(--text-muted)]">
              Target: {formatMinutesAsHours(prefs.dailyStudyTargetMinutes)}
            </div>
          </SurfaceCard>
        </Link>

        <Link to="/fitness" className="block">
          <SurfaceCard interactive className="h-full space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[var(--text-secondary)]">
                Fitness
              </span>
              <Activity className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="font-display text-2xl font-bold">
              {metrics.fitnessTodayMin} min
            </div>
            <div className="text-xs text-[var(--text-muted)]">
              Target: {prefs.dailyFitnessTargetMinutes} min
            </div>
          </SurfaceCard>
        </Link>

        <Link to="/water" className="block">
          <SurfaceCard interactive className="h-full space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[var(--text-secondary)]">
                Water
              </span>
              <Droplets className="h-4 w-4 text-cyan-400" />
            </div>
            <div className="font-display text-2xl font-bold">
              {formatWaterAmount(metrics.waterTodayMl, prefs.waterUnit)}
            </div>
            <div className="text-xs text-[var(--text-muted)]">
              Target: {formatWaterAmount(prefs.dailyWaterTargetMl, prefs.waterUnit)}
            </div>
          </SurfaceCard>
        </Link>
      </div>

      {(metrics.nextRoutine || metrics.nextExam || metrics.dueReviews > 0) && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {metrics.nextRoutine && (
            <Link to="/routine" className="block">
              <SurfaceCard interactive className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Clock className="h-5 w-5 text-sky-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs text-[var(--text-muted)]">
                      Next Routine Block
                    </div>
                    <div className="truncate font-display text-sm font-bold">
                      {metrics.nextRoutine.time} · {metrics.nextRoutine.title}
                    </div>
                  </div>
                </div>
                <Badge tone="sky">{metrics.nextRoutine.durationMinutes}m</Badge>
              </SurfaceCard>
            </Link>
          )}

          {metrics.nextExam && (
            <Link to="/study" className="block">
              <SurfaceCard interactive className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <GraduationCap className="h-5 w-5 text-indigo-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs text-[var(--text-muted)]">
                      Upcoming Deadline
                    </div>
                    <div className="truncate font-display text-sm font-bold">
                      {metrics.nextExam.title}
                    </div>
                  </div>
                </div>
                <Badge tone="indigo">{metrics.nextExam.dueDate}</Badge>
              </SurfaceCard>
            </Link>
          )}

          {metrics.dueReviews > 0 && (
            <Link to="/study" className="block">
              <SurfaceCard interactive className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <BookOpen className="h-5 w-5 text-amber-400 shrink-0" />
                  <div>
                    <div className="text-xs text-[var(--text-muted)]">
                      Spaced Review Queue
                    </div>
                    <div className="font-display text-sm font-bold">
                      {metrics.dueReviews} topic{metrics.dueReviews > 1 ? 's' : ''} due today
                    </div>
                  </div>
                </div>
                <Badge tone="amber">Review</Badge>
              </SurfaceCard>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
