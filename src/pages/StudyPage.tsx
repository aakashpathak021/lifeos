import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CalendarClock,
  Check,
  Flame,
  GraduationCap,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Save,
  Settings2,
  SkipForward,
  Trash2,
  Volume2,
} from 'lucide-react';
import { useLifeOS } from '../store/LifeOSContext';
import { DEFAULT_STUDY_SUBJECTS } from '../store/seed';
import { SurfaceCard } from '../components/ui/SurfaceCard';
import { Button } from '../components/ui/Button';
import { Input, Select } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { ModuleTabs } from '../components/ui/ModuleTabs';
import { EmptyState } from '../components/ui/EmptyState';
import { formatMinutesAsHours } from '../utils/dates';
import { focusAudio, type AmbientSoundMode } from '../utils/focusAudio';

type StudyTab = 'tracker' | 'exams' | 'settings';
type PomodoroPhase = 'study' | 'shortBreak' | 'longBreak';

const FOCUS_PRESETS = [15, 25, 45, 60] as const;

function formatTimerClock(seconds: number): string {
  const m = Math.floor(seconds / 60)
    .toString()
    .padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function getDaysUntil(todayKey: string, dueDate: string): number {
  const start = new Date(`${todayKey}T00:00:00Z`).getTime();
  const end = new Date(`${dueDate}T00:00:00Z`).getTime();
  return Math.round((end - start) / 86_400_000);
}

export function StudyPage() {
  const {
    state,
    todayKey,
    addStudySession,
    deleteStudySession,
    advanceStudyReview,
    addCustomSubject,
    addExamDeadline,
    toggleExamCompleted,
    deleteExamDeadline,
    updatePreferences,
  } = useLifeOS();
  const prefs = state.user.preferences;
  const pom = prefs.pomodoro;

  const [activeTab, setActiveTab] = useState<StudyTab>('tracker');
  const subjects = useMemo(
    () =>
      Array.from(
        new Set([...DEFAULT_STUDY_SUBJECTS, ...state.customSubjects]),
      ),
    [state.customSubjects],
  );

  // Focus timer state (customizable right on the timer)
  const [subject, setSubject] = useState<string>(subjects[0]);
  const [topic, setTopic] = useState('');
  const [notes, setNotes] = useState('');
  const [needsReview, setNeedsReview] = useState(false);
  const [phase, setPhase] = useState<PomodoroPhase>('study');
  const [completedPomodoros, setCompletedPomodoros] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [focusMinutes, setFocusMinutes] = useState<number>(pom.studyMinutes);
  const [secondsLeft, setSecondsLeft] = useState<number>(pom.studyMinutes * 60);

  // Ambient focus audio
  const [ambientMode, setAmbientMode] = useState<AmbientSoundMode>('off');
  const [ambientVolume, setAmbientVolume] = useState(0.5);

  // Collapsible manual log
  const [showManualLog, setShowManualLog] = useState(false);
  const [manualMinutes, setManualMinutes] = useState('45');
  const [newSubject, setNewSubject] = useState('');

  // Exam form
  const [examTitle, setExamTitle] = useState('');
  const [examSubject, setExamSubject] = useState<string>(subjects[0]);
  const [examDueDate, setExamDueDate] = useState(todayKey);
  const [examTargetHours, setExamTargetHours] = useState('10');

  const phaseTotalSeconds =
    phase === 'study'
      ? focusMinutes * 60
      : phase === 'shortBreak'
        ? pom.shortBreakMinutes * 60
        : pom.longBreakMinutes * 60;

  const applyFocusDuration = (mins: number) => {
    const valid = Math.min(240, Math.max(1, Math.round(mins) || 25));
    setFocusMinutes(valid);
    updatePreferences({ pomodoro: { ...pom, studyMinutes: valid } });
    if (!isRunning && phase === 'study') {
      setSecondsLeft(valid * 60);
    }
  };

  // Manage ambient audio playback cleanly
  useEffect(() => {
    if (isRunning && phase === 'study' && ambientMode !== 'off') {
      focusAudio.startAmbient(ambientMode, ambientVolume);
    } else {
      focusAudio.stopAmbient();
    }
    return () => {
      focusAudio.stopAmbient();
    };
  }, [isRunning, phase, ambientMode]);

  useEffect(() => {
    focusAudio.setVolume(ambientMode, ambientVolume);
  }, [ambientMode, ambientVolume]);

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          focusAudio.playChime();
          if (phase === 'study') {
            const now = new Date();
            const start = new Date(now.getTime() - focusMinutes * 60_000);
            addStudySession({
              subject,
              topic: topic.trim() || 'Focus Session',
              startTime: start.toISOString(),
              endTime: now.toISOString(),
              durationMinutes: focusMinutes,
              notes: notes.trim() || undefined,
              mode: 'pomodoro',
              date: todayKey,
              needsReview,
            });
            const nextCount = completedPomodoros + 1;
            setCompletedPomodoros(nextCount);
            const nextPhase: PomodoroPhase =
              nextCount % pom.sessionsBeforeLongBreak === 0
                ? 'longBreak'
                : 'shortBreak';
            setPhase(nextPhase);
            return nextPhase === 'longBreak'
              ? pom.longBreakMinutes * 60
              : pom.shortBreakMinutes * 60;
          } else {
            setPhase('study');
            return focusMinutes * 60;
          }
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [
    isRunning,
    phase,
    focusMinutes,
    pom,
    subject,
    topic,
    notes,
    needsReview,
    todayKey,
    completedPomodoros,
    addStudySession,
  ]);

  const handleResetTimer = () => {
    setIsRunning(false);
    setPhase('study');
    setSecondsLeft(focusMinutes * 60);
  };

  const handleSkipBreak = () => {
    if (phase === 'study') return;
    setIsRunning(false);
    setPhase('study');
    setSecondsLeft(focusMinutes * 60);
  };

  const handleSaveElapsedStudy = () => {
    if (phase !== 'study') return;
    const elapsedSec = phaseTotalSeconds - secondsLeft;
    const elapsedMin = Math.max(1, Math.round(elapsedSec / 60));
    const now = new Date();
    const start = new Date(now.getTime() - elapsedMin * 60_000);
    addStudySession({
      subject,
      topic: topic.trim() || 'Focus Session',
      startTime: start.toISOString(),
      endTime: now.toISOString(),
      durationMinutes: elapsedMin,
      notes: notes.trim() || undefined,
      mode: 'timer',
      date: todayKey,
      needsReview,
    });
    setTopic('');
    setNotes('');
    setNeedsReview(false);
    handleResetTimer();
  };

  const handleManualLog = (event: React.FormEvent) => {
    event.preventDefault();
    const mins = Math.max(1, Math.round(Number(manualMinutes) || 0));
    const now = new Date();
    const start = new Date(now.getTime() - mins * 60_000);
    addStudySession({
      subject,
      topic: topic.trim() || 'Study Session',
      startTime: start.toISOString(),
      endTime: now.toISOString(),
      durationMinutes: mins,
      notes: notes.trim() || undefined,
      mode: 'manual',
      date: todayKey,
      needsReview,
    });
    setTopic('');
    setNotes('');
    setNeedsReview(false);
    setShowManualLog(false);
  };

  const handleAddExam = (event: React.FormEvent) => {
    event.preventDefault();
    if (!examTitle.trim()) return;
    addExamDeadline({
      title: examTitle.trim(),
      subject: examSubject,
      dueDate: examDueDate,
      targetHours: Math.max(1, Number(examTargetHours) || 5),
    });
    setExamTitle('');
  };

  const todayMinutes = useMemo(
    () =>
      state.studySessions
        .filter((s) => s.date === todayKey)
        .reduce((sum, s) => sum + s.durationMinutes, 0),
    [state.studySessions, todayKey],
  );

  const reviewQueue = useMemo(
    () =>
      state.studySessions
        .filter((s) => s.needsReview && s.nextReviewDate)
        .sort((a, b) =>
          (a.nextReviewDate ?? '').localeCompare(b.nextReviewDate ?? ''),
        ),
    [state.studySessions],
  );

  const dueReviewsCount = useMemo(
    () =>
      reviewQueue.filter(
        (s) => (s.nextReviewDate ?? '9999-99-99') <= todayKey,
      ).length,
    [reviewQueue, todayKey],
  );

  const hoursBySubject = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of state.studySessions) {
      map.set(s.subject, (map.get(s.subject) ?? 0) + s.durationMinutes / 60);
    }
    return map;
  }, [state.studySessions]);

  const handleAddSubject = () => {
    const clean = newSubject.trim();
    if (!clean) return;
    addCustomSubject(clean);
    setSubject(clean);
    setNewSubject('');
  };

  return (
    <div className="space-y-6">
      <ModuleTabs
        tabs={[
          { id: 'tracker', label: 'Focus & Sessions', icon: BookOpen },
          {
            id: 'exams',
            label: `Exams & Review${dueReviewsCount > 0 ? ` (${dueReviewsCount})` : ''}`,
            icon: GraduationCap,
          },
          { id: 'settings', label: 'Study Settings', icon: Settings2 },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      {activeTab === 'settings' ? (
        <SurfaceCard className="max-w-2xl space-y-6">
          <div>
            <h2 className="font-display text-lg font-bold">Study Settings</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Configure your study goals, break intervals, and subjects.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Daily Study Target (minutes)"
              type="number"
              min={15}
              max={720}
              step={15}
              value={prefs.dailyStudyTargetMinutes}
              onChange={(e) =>
                updatePreferences({
                  dailyStudyTargetMinutes: Math.max(
                    15,
                    Number(e.target.value) || 60,
                  ),
                })
              }
            />
            <Input
              label="Weekly Study Target (minutes)"
              type="number"
              min={30}
              max={5000}
              step={30}
              value={prefs.weeklyStudyTargetMinutes}
              onChange={(e) =>
                updatePreferences({
                  weeklyStudyTargetMinutes: Math.max(
                    30,
                    Number(e.target.value) || 300,
                  ),
                })
              }
            />
            <Input
              label="Default Focus Duration (minutes)"
              type="number"
              min={1}
              max={240}
              value={pom.studyMinutes}
              onChange={(e) => applyFocusDuration(Number(e.target.value))}
            />
            <Input
              label="Short Break (minutes)"
              type="number"
              min={1}
              max={30}
              value={pom.shortBreakMinutes}
              onChange={(e) =>
                updatePreferences({
                  pomodoro: {
                    ...pom,
                    shortBreakMinutes: Math.max(1, Number(e.target.value) || 5),
                  },
                })
              }
            />
            <Input
              label="Long Break (minutes)"
              type="number"
              min={5}
              max={60}
              value={pom.longBreakMinutes}
              onChange={(e) =>
                updatePreferences({
                  pomodoro: {
                    ...pom,
                    longBreakMinutes: Math.max(5, Number(e.target.value) || 15),
                  },
                })
              }
            />
            <Input
              label="Sessions Before Long Break"
              type="number"
              min={2}
              max={8}
              value={pom.sessionsBeforeLongBreak}
              onChange={(e) =>
                updatePreferences({
                  pomodoro: {
                    ...pom,
                    sessionsBeforeLongBreak: Math.max(
                      2,
                      Number(e.target.value) || 4,
                    ),
                  },
                })
              }
            />
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-4 space-y-3">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              Subjects
            </div>
            <div className="flex flex-wrap gap-1.5">
              {subjects.map((sub) => (
                <Badge key={sub} tone="neutral">
                  {sub}
                </Badge>
              ))}
            </div>
            <div className="flex flex-wrap items-end gap-2">
              <div className="flex-1 min-w-[200px]">
                <Input
                  label="Add Custom Subject"
                  placeholder="e.g., Physics, System Design"
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                />
              </div>
              <Button
                variant="secondary"
                leftIcon={<Plus className="h-4 w-4" />}
                onClick={handleAddSubject}
              >
                Add Subject
              </Button>
            </div>
          </div>
        </SurfaceCard>
      ) : activeTab === 'exams' ? (
        <div className="grid gap-6 lg:grid-cols-5">
          {/* Exam & Deadline Countdown */}
          <SurfaceCard className="lg:col-span-2 space-y-4">
            <div>
              <h2 className="font-display text-lg font-bold">
                Add Exam or Assignment
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Track countdown days and study progress per subject.
              </p>
            </div>

            <form onSubmit={handleAddExam} className="space-y-3.5">
              <Input
                label="Exam / Assignment Title"
                placeholder="e.g., Calculus Midterm, Final Project"
                value={examTitle}
                onChange={(e) => setExamTitle(e.target.value)}
                required
              />
              <Select
                label="Subject"
                value={examSubject}
                onChange={(e) => setExamSubject(e.target.value)}
              >
                {subjects.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </Select>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Due Date"
                  type="date"
                  value={examDueDate}
                  onChange={(e) => setExamDueDate(e.target.value)}
                  required
                />
                <Input
                  label="Prep Goal (hours)"
                  type="number"
                  min={1}
                  max={200}
                  value={examTargetHours}
                  onChange={(e) => setExamTargetHours(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full">
                Add Deadline
              </Button>
            </form>
          </SurfaceCard>

          {/* Deadlines + Spaced Repetition Queue */}
          <div className="lg:col-span-3 space-y-6">
            <div className="space-y-3">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Exam & Assignment Countdowns
              </h3>
              {state.examDeadlines.length === 0 ? (
                <EmptyState
                  icon={<CalendarClock className="h-6 w-6" />}
                  title="No exams or deadlines yet"
                  description="Add upcoming exams or assignments to see countdowns and subject prep hours."
                />
              ) : (
                state.examDeadlines.map((ex) => {
                  const daysLeft = getDaysUntil(todayKey, ex.dueDate);
                  const loggedHours = Number(
                    (hoursBySubject.get(ex.subject) ?? 0).toFixed(1),
                  );
                  const pct = Math.min(
                    100,
                    Math.round((loggedHours / Math.max(1, ex.targetHours)) * 100),
                  );
                  return (
                    <SurfaceCard key={ex.examId} className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={[
                                'font-display font-bold',
                                ex.completed
                                  ? 'line-through text-[var(--text-muted)]'
                                  : 'text-[var(--text-primary)]',
                              ].join(' ')}
                            >
                              {ex.title}
                            </span>
                            <Badge tone="indigo">{ex.subject}</Badge>
                            {!ex.completed && (
                              <Badge
                                tone={
                                  daysLeft < 0
                                    ? 'rose'
                                    : daysLeft <= 3
                                      ? 'amber'
                                      : 'sky'
                                }
                              >
                                {daysLeft < 0
                                  ? `${Math.abs(daysLeft)}d overdue`
                                  : daysLeft === 0
                                    ? 'Due Today'
                                    : `${daysLeft}d left`}
                              </Badge>
                            )}
                          </div>
                          <div className="mt-1 text-xs text-[var(--text-secondary)]">
                            Due {ex.dueDate} · {loggedHours}h / {ex.targetHours}h
                            studied
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          <Button
                            size="sm"
                            variant={ex.completed ? 'secondary' : 'primary'}
                            leftIcon={<Check className="h-3.5 w-3.5" />}
                            onClick={() => toggleExamCompleted(ex.examId)}
                          >
                            {ex.completed ? 'Done' : 'Finish'}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            aria-label="Delete exam deadline"
                            onClick={() => deleteExamDeadline(ex.examId)}
                          >
                            <Trash2 className="h-4 w-4 text-rose-400" />
                          </Button>
                        </div>
                      </div>

                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-300/40 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-sky-400 to-indigo-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </SurfaceCard>
                  );
                })
              )}
            </div>

            {/* Spaced Repetition Review Queue */}
            <div className="space-y-3">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Spaced-Repetition Review Queue
              </h3>
              {reviewQueue.length === 0 ? (
                <SurfaceCard className="text-sm text-[var(--text-secondary)]">
                  Mark any hard topic with <strong>&ldquo;Queue for Spaced Review&rdquo;</strong> during a study session to revisit it automatically after 1d → 3d → 7d.
                </SurfaceCard>
              ) : (
                reviewQueue.map((ses) => {
                  const isDue = (ses.nextReviewDate ?? '') <= todayKey;
                  const stageLabel =
                    (ses.reviewStage ?? 0) === 0
                      ? '1-Day Review'
                      : (ses.reviewStage ?? 0) === 1
                        ? '3-Day Review'
                        : '7-Day Final Review';
                  return (
                    <SurfaceCard
                      key={ses.sessionId}
                      className="flex items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display font-bold">
                            {ses.topic}
                          </span>
                          <Badge tone={isDue ? 'amber' : 'neutral'}>
                            {isDue ? 'Due Now' : `Next: ${ses.nextReviewDate}`}
                          </Badge>
                          <Badge tone="sky">{stageLabel}</Badge>
                        </div>
                        <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                          {ses.subject} · Originally studied {ses.date}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant={isDue ? 'primary' : 'secondary'}
                        leftIcon={<Check className="h-3.5 w-3.5" />}
                        onClick={() => advanceStudyReview(ses.sessionId)}
                      >
                        Reviewed
                      </Button>
                    </SurfaceCard>
                  );
                })
              )}
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <SurfaceCard>
              <div className="text-xs text-[var(--text-muted)]">Today</div>
              <div className="font-display text-2xl font-bold mt-1">
                {formatMinutesAsHours(todayMinutes)}{' '}
                <span className="text-sm font-normal text-[var(--text-muted)]">
                  / {formatMinutesAsHours(prefs.dailyStudyTargetMinutes)}
                </span>
              </div>
            </SurfaceCard>
            <SurfaceCard>
              <div className="text-xs text-[var(--text-muted)]">Study Streak</div>
              <div className="font-display text-2xl font-bold mt-1 inline-flex items-center gap-1.5">
                <Flame className="h-5 w-5 text-orange-400" />
                {state.progress.currentStreaks.study ?? 0}d
              </div>
            </SurfaceCard>
            <SurfaceCard>
              <div className="text-xs text-[var(--text-muted)]">Due Reviews</div>
              <div className="font-display text-2xl font-bold mt-1">
                {dueReviewsCount}
              </div>
            </SurfaceCard>
          </div>

          <div className="grid gap-6 lg:grid-cols-5">
            {/* Focus Session Timer */}
            <SurfaceCard className="lg:col-span-2 space-y-5">
              <div className="flex items-center justify-between">
                <Badge tone={phase === 'study' ? 'sky' : 'emerald'}>
                  {phase === 'study'
                    ? 'Focus Session'
                    : phase === 'shortBreak'
                      ? 'Short Break'
                      : 'Long Break'}
                </Badge>
                <button
                  type="button"
                  onClick={() => setShowManualLog((v) => !v)}
                  className="text-xs font-medium text-sky-400 hover:underline cursor-pointer"
                >
                  {showManualLog ? 'Use Timer' : '+ Log Past Session'}
                </button>
              </div>

              {!showManualLog ? (
                <>
                  {phase === 'study' && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                        <span>Focus Time (min)</span>
                        <input
                          type="number"
                          aria-label="Custom focus session minutes"
                          min={1}
                          max={240}
                          disabled={isRunning}
                          value={focusMinutes}
                          onChange={(e) =>
                            applyFocusDuration(Number(e.target.value))
                          }
                          className="w-16 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-right text-xs font-semibold text-[var(--text-primary)] disabled:opacity-50 lifeos-focus"
                        />
                      </div>
                      <div className="grid grid-cols-4 gap-1.5">
                        {FOCUS_PRESETS.map((m) => (
                          <button
                            key={m}
                            type="button"
                            disabled={isRunning}
                            onClick={() => applyFocusDuration(m)}
                            className={[
                              'rounded-lg border py-1 text-xs font-medium transition-colors lifeos-focus cursor-pointer disabled:opacity-50',
                              focusMinutes === m
                                ? 'border-sky-400 bg-sky-500/20 text-sky-400'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40 text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                            ].join(' ')}
                          >
                            {m}m
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 py-6 text-center">
                    <div className="font-display text-5xl font-bold tracking-tight">
                      {formatTimerClock(secondsLeft)}
                    </div>
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      <Button
                        size="sm"
                        leftIcon={
                          isRunning ? (
                            <Pause className="h-4 w-4" />
                          ) : (
                            <Play className="h-4 w-4" />
                          )
                        }
                        onClick={() => setIsRunning((r) => !r)}
                      >
                        {isRunning ? 'Pause' : 'Start'}
                      </Button>
                      {phase !== 'study' && (
                        <Button
                          size="sm"
                          variant="secondary"
                          leftIcon={<SkipForward className="h-4 w-4" />}
                          onClick={handleSkipBreak}
                        >
                          Back to Focus
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        leftIcon={<RotateCcw className="h-4 w-4" />}
                        onClick={handleResetTimer}
                      >
                        Reset
                      </Button>
                    </div>
                    {phase === 'study' && secondsLeft < phaseTotalSeconds && (
                      <div className="mt-3">
                        <Button
                          size="sm"
                          variant="secondary"
                          leftIcon={<Save className="h-3.5 w-3.5" />}
                          onClick={handleSaveElapsedStudy}
                        >
                          Save Session
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Built-in Offline Ambient Focus Sound */}
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/35 p-3 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text-secondary)]">
                        <Volume2 className="h-3.5 w-3.5 text-sky-400" />
                        Focus Sound
                      </span>
                      <div className="flex gap-1">
                        {(
                          [
                            ['off', 'Off'],
                            ['brown', 'Rain/Noise'],
                            ['pulse', 'Calm Tone'],
                          ] as const
                        ).map(([mode, label]) => (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => setAmbientMode(mode)}
                            className={[
                              'rounded-lg px-2 py-0.5 text-[11px] font-medium cursor-pointer',
                              ambientMode === mode
                                ? 'bg-sky-500/20 text-sky-400 border border-sky-400/40'
                                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
                            ].join(' ')}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>
                    {ambientMode !== 'off' && (
                      <input
                        type="range"
                        aria-label="Ambient sound volume"
                        min={0.1}
                        max={1}
                        step={0.1}
                        value={ambientVolume}
                        onChange={(e) => setAmbientVolume(Number(e.target.value))}
                        className="w-full accent-sky-400 cursor-pointer"
                      />
                    )}
                  </div>
                </>
              ) : (
                <form onSubmit={handleManualLog} className="space-y-3">
                  <Input
                    label="Duration (minutes)"
                    type="number"
                    min={1}
                    max={600}
                    value={manualMinutes}
                    onChange={(e) => setManualMinutes(e.target.value)}
                    required
                  />
                  <Button type="submit" className="w-full">
                    Save Past Session
                  </Button>
                </form>
              )}

              <div className="space-y-3">
                <Select
                  label="Subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                >
                  {subjects.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </Select>
                <Input
                  label="Topic (Optional)"
                  placeholder="What are you studying?"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                />
                <Input
                  label="Notes (Optional)"
                  placeholder="Key takeaways"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
                <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={needsReview}
                    onChange={(e) => setNeedsReview(e.target.checked)}
                    className="h-4 w-4 rounded accent-sky-500"
                  />
                  Queue topic for Spaced Review (1d → 3d → 7d)
                </label>
              </div>
            </SurfaceCard>

            {/* Session History */}
            <div className="lg:col-span-3 space-y-3">
              {state.studySessions.length === 0 ? (
                <EmptyState
                  icon={<BookOpen className="h-6 w-6" />}
                  title="No study sessions yet"
                  description="Set your focus duration and start a session."
                />
              ) : (
                state.studySessions.map((ses) => (
                  <SurfaceCard
                    key={ses.sessionId}
                    className="flex items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display font-bold text-[var(--text-primary)]">
                          {ses.subject}
                        </span>
                        <Badge tone="sky">{ses.durationMinutes} min</Badge>
                        {ses.needsReview && (
                          <Badge tone="amber">In Review Queue</Badge>
                        )}
                      </div>
                      <div className="text-xs text-[var(--text-secondary)]">
                        {ses.topic} · {ses.date}
                      </div>
                      {ses.notes && (
                        <p className="text-xs text-[var(--text-muted)]">
                          {ses.notes}
                        </p>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label="Delete study session"
                      onClick={() => deleteStudySession(ses.sessionId)}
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
