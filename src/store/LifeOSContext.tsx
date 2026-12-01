import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type {
  ExamDeadline,
  FitnessRecord,
  Habit,
  HabitCompletion,
  HabitStatus,
  JournalEntry,
  LifeOSState,
  RewardTransaction,
  RoutineActivity,
  SleepRecord,
  StudySession,
  ThemeMode,
  UserPreferences,
  UserProfile,
  WaterRecord,
} from '../types/lifeos';
import { createInitialLifeOSState, LEVEL_DEFINITIONS } from './seed';
import {
  exportLifeOSState,
  loadLifeOSState,
  normalizeLifeOSState,
  saveLifeOSState,
} from './storage';
import { addDaysToDateKey, getLocalDateKey, makeId } from '../utils/dates';
import { computeDateSetStreak, computeHabitStreaks } from '../utils/streaks';

interface LevelInfo {
  level: number;
  name: string;
  currentLevelMinXP: number;
  nextLevelMinXP: number | null;
  progressPercent: number;
}

export type NewHabitInput = Omit<Habit, 'habitId' | 'userId' | 'createdAt' | 'status'> & {
  status?: HabitStatus;
};

interface LifeOSContextValue {
  state: LifeOSState;
  todayKey: string;
  levelInfo: LevelInfo;
  effectiveReducedMotion: boolean;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  updateProfile: (patch: Partial<Pick<UserProfile, 'name' | 'email' | 'timezone' | 'profilePicture'>>) => void;
  exportDataJson: () => string;
  importDataJson: (rawJson: string) => boolean;
  resetAllData: () => void;
  // Habits
  addHabit: (input: NewHabitInput) => Habit;
  updateHabit: (habitId: string, patch: Partial<Omit<Habit, 'habitId' | 'userId' | 'createdAt'>>) => void;
  deleteHabit: (habitId: string) => void;
  duplicateHabit: (habitId: string) => void;
  setHabitStatus: (habitId: string, status: HabitStatus) => void;
  toggleHabitCompletion: (habitId: string, dateKey?: string) => void;
  addCustomCategory: (category: string) => void;
  // Sleep
  addSleepRecord: (input: Omit<SleepRecord, 'sleepId' | 'userId'>) => void;
  deleteSleepRecord: (sleepId: string) => void;
  // Water
  addWaterRecord: (amountMl: number, dateKey?: string) => void;
  updateWaterRecord: (recordId: string, amountMl: number) => void;
  deleteWaterRecord: (recordId: string) => void;
  // Study & Exams
  addStudySession: (input: Omit<StudySession, 'sessionId' | 'userId'>) => void;
  deleteStudySession: (sessionId: string) => void;
  advanceStudyReview: (sessionId: string) => void;
  addCustomSubject: (subject: string) => void;
  addExamDeadline: (input: Omit<ExamDeadline, 'examId' | 'userId' | 'completed'>) => void;
  toggleExamCompleted: (examId: string) => void;
  deleteExamDeadline: (examId: string) => void;
  // Fitness
  addFitnessRecord: (input: Omit<FitnessRecord, 'activityId' | 'userId'>) => void;
  deleteFitnessRecord: (activityId: string) => void;
  addCustomFitnessType: (activityType: string) => void;
  // Routine
  addRoutineActivity: (input: Omit<RoutineActivity, 'routineId' | 'userId' | 'order' | 'completedDates'>) => void;
  updateRoutineActivity: (routineId: string, patch: Partial<Omit<RoutineActivity, 'routineId' | 'userId'>>) => void;
  deleteRoutineActivity: (routineId: string) => void;
  toggleRoutineCompletion: (routineId: string, dateKey?: string) => void;
  loadStarterRoutine: () => void;
  // Journal
  upsertJournalEntry: (input: Omit<JournalEntry, 'entryId' | 'userId' | 'updatedAt'>) => void;
  deleteJournalEntry: (entryId: string) => void;
}

const LifeOSContext = createContext<LifeOSContextValue | null>(null);

export function computeLevelInfo(totalXP: number): LevelInfo {
  type LevelDef = (typeof LEVEL_DEFINITIONS)[number];
  let current: LevelDef = LEVEL_DEFINITIONS[0];
  let next: LevelDef | null = LEVEL_DEFINITIONS[1] ?? null;

  for (let i = 0; i < LEVEL_DEFINITIONS.length; i++) {
    if (totalXP >= LEVEL_DEFINITIONS[i].minXP) {
      current = LEVEL_DEFINITIONS[i];
      next = LEVEL_DEFINITIONS[i + 1] ?? null;
    }
  }

  if (!next) {
    return {
      level: current.level,
      name: current.name,
      currentLevelMinXP: current.minXP,
      nextLevelMinXP: null,
      progressPercent: 100,
    };
  }

  const span = next.minXP - current.minXP;
  const gained = totalXP - current.minXP;
  const progressPercent = Math.min(100, Math.max(0, Math.round((gained / span) * 100)));

  return {
    level: current.level,
    name: current.name,
    currentLevelMinXP: current.minXP,
    nextLevelMinXP: next.minXP,
    progressPercent,
  };
}

function recalculateStreaks(state: LifeOSState, todayKey: string): LifeOSState['progress'] {
  const currentStreaks: Record<string, number> = {};
  const longestStreaks: Record<string, number> = {};

  for (const habit of state.habits) {
    const res = computeHabitStreaks(habit, state.habitCompletions, todayKey);
    currentStreaks[habit.habitId] = res.current;
    longestStreaks[habit.habitId] = res.longest;
  }

  const studyStreak = computeDateSetStreak(
    state.studySessions.map((s) => s.date),
    todayKey,
  );
  currentStreaks.study = studyStreak.current;
  longestStreaks.study = studyStreak.longest;

  const sleepStreak = computeDateSetStreak(
    state.sleepRecords.map((s) => s.date),
    todayKey,
  );
  currentStreaks.sleep = sleepStreak.current;
  longestStreaks.sleep = sleepStreak.longest;

  const fitnessStreak = computeDateSetStreak(
    state.fitnessRecords.map((f) => f.date),
    todayKey,
  );
  currentStreaks.fitness = fitnessStreak.current;
  longestStreaks.fitness = fitnessStreak.longest;

  const activeHabitDates = state.habitCompletions
    .filter((c) => c.completionStatus === 'completed')
    .map((c) => c.completionDate);
  const overall = computeDateSetStreak(
    [
      ...activeHabitDates,
      ...state.studySessions.map((s) => s.date),
      ...state.fitnessRecords.map((f) => f.date),
    ],
    todayKey,
  );
  currentStreaks.overall = overall.current;
  longestStreaks.overall = overall.longest;

  return {
    ...state.progress,
    currentLevel: computeLevelInfo(state.progress.totalXP).level,
    currentStreaks,
    longestStreaks,
  };
}

function applyRewardOnce(
  progress: LifeOSState['progress'],
  eventKey: string,
  title: string,
  xpDelta: number,
  coinsDelta: number,
): LifeOSState['progress'] {
  const alreadyAwarded = progress.transactions.some(
    (t) => t.eventKey === eventKey && t.type === 'earn',
  );
  if (alreadyAwarded) return progress;

  const nextXP = Math.max(0, progress.totalXP + xpDelta);
  const nextCoins = Math.max(0, progress.coins + coinsDelta);
  const tx: RewardTransaction = {
    transactionId: makeId('tx'),
    title,
    type: 'earn',
    xpDelta,
    coinsDelta,
    eventKey,
    timestamp: new Date().toISOString(),
  };

  return {
    ...progress,
    totalXP: nextXP,
    currentLevel: computeLevelInfo(nextXP).level,
    coins: nextCoins,
    transactions: [tx, ...progress.transactions].slice(0, 200),
  };
}

export function LifeOSProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<LifeOSState>(() =>
    loadLifeOSState(createInitialLifeOSState),
  );

  const [osReducedMotion, setOsReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => setOsReducedMotion(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const effectiveReducedMotion = osReducedMotion || state.user.preferences.reducedMotion;

  useEffect(() => {
    saveLifeOSState(state);
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.user.preferences.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    if (effectiveReducedMotion) {
      root.classList.add('reduce-motion');
    } else {
      root.classList.remove('reduce-motion');
    }

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute(
        'content',
        state.user.preferences.theme === 'dark' ? '#070b14' : '#f3f6fb',
      );
    }
  }, [state.user.preferences.theme, effectiveReducedMotion]);

  const value = useMemo<LifeOSContextValue>(() => {
    const todayKey = getLocalDateKey(state.user.timezone);
    const levelInfo = computeLevelInfo(state.progress.totalXP);

    return {
      state,
      todayKey,
      levelInfo,
      effectiveReducedMotion,
      setTheme: (theme) => {
        setState((prev) => ({
          ...prev,
          user: {
            ...prev.user,
            preferences: { ...prev.user.preferences, theme },
          },
        }));
      },
      toggleTheme: () => {
        setState((prev) => ({
          ...prev,
          user: {
            ...prev.user,
            preferences: {
              ...prev.user.preferences,
              theme: prev.user.preferences.theme === 'dark' ? 'light' : 'dark',
            },
          },
        }));
      },
      updatePreferences: (patch) => {
        setState((prev) => ({
          ...prev,
          user: {
            ...prev.user,
            preferences: {
              ...prev.user.preferences,
              ...patch,
              pomodoro: {
                ...prev.user.preferences.pomodoro,
                ...(patch.pomodoro ?? {}),
              },
            },
          },
        }));
      },
      updateProfile: (patch) => {
        setState((prev) => ({
          ...prev,
          user: {
            ...prev.user,
            ...patch,
          },
        }));
      },
      exportDataJson: () => exportLifeOSState(state),
      importDataJson: (rawJson) => {
        try {
          const parsed = JSON.parse(rawJson) as Partial<LifeOSState>;
          if (!parsed || typeof parsed !== 'object' || !parsed.user) {
            return false;
          }
          const normalized = normalizeLifeOSState(
            parsed,
            createInitialLifeOSState,
          );
          setState(normalized);
          return true;
        } catch {
          return false;
        }
      },
      resetAllData: () => {
        setState(createInitialLifeOSState());
      },

      // --- HABITS ---
      addHabit: (input) => {
        const created: Habit = {
          ...input,
          habitId: makeId('habit'),
          userId: state.user.userId,
          status: input.status ?? 'active',
          createdAt: new Date().toISOString(),
        };
        setState((prev) => {
          const next = { ...prev, habits: [created, ...prev.habits] };
          return {
            ...next,
            progress: recalculateStreaks(next, getLocalDateKey(prev.user.timezone)),
          };
        });
        return created;
      },

      updateHabit: (habitId, patch) => {
        setState((prev) => {
          const next = {
            ...prev,
            habits: prev.habits.map((h) =>
              h.habitId === habitId ? { ...h, ...patch } : h,
            ),
          };
          return {
            ...next,
            progress: recalculateStreaks(next, getLocalDateKey(prev.user.timezone)),
          };
        });
      },

      deleteHabit: (habitId) => {
        setState((prev) => {
          const next = {
            ...prev,
            habits: prev.habits.filter((h) => h.habitId !== habitId),
          };
          return {
            ...next,
            progress: recalculateStreaks(next, getLocalDateKey(prev.user.timezone)),
          };
        });
      },

      duplicateHabit: (habitId) => {
        setState((prev) => {
          const source = prev.habits.find((h) => h.habitId === habitId);
          if (!source) return prev;
          const copy: Habit = {
            ...source,
            habitId: makeId('habit'),
            title: `${source.title} (Copy)`,
            status: 'active',
            createdAt: new Date().toISOString(),
          };
          return { ...prev, habits: [copy, ...prev.habits] };
        });
      },

      setHabitStatus: (habitId, status) => {
        setState((prev) => ({
          ...prev,
          habits: prev.habits.map((h) =>
            h.habitId === habitId ? { ...h, status } : h,
          ),
        }));
      },

      toggleHabitCompletion: (habitId, dateKey) => {
        setState((prev) => {
          const targetDate = dateKey ?? getLocalDateKey(prev.user.timezone);
          const habit = prev.habits.find((h) => h.habitId === habitId);
          if (!habit) return prev;

          const existingIdx = prev.habitCompletions.findIndex(
            (c) => c.habitId === habitId && c.completionDate === targetDate,
          );
          const existing = existingIdx >= 0 ? prev.habitCompletions[existingIdx] : null;
          const nowIso = new Date().toISOString();

          let nextCompletions = [...prev.habitCompletions];
          let nextProgress = { ...prev.progress };

          if (!existing || existing.completionStatus === 'undone') {
            // Mark complete — award XP & coins if not already rewarded for this event or re-award after undo
            const xp = habit.xpValue;
            const coins = habit.coinValue;
            const updatedRecord: HabitCompletion = {
              completionId: existing?.completionId ?? makeId('comp'),
              userId: prev.user.userId,
              habitId,
              completionDate: targetDate,
              completionStatus: 'completed',
              earnedXP: xp,
              earnedCoins: coins,
              timestamp: nowIso,
            };
            if (existingIdx >= 0) {
              nextCompletions[existingIdx] = updatedRecord;
            } else {
              nextCompletions = [updatedRecord, ...nextCompletions];
            }

            // Prevent duplicate earn if the latest transaction for this habit+date was already an earn without reversal
            const txKey = `habit:${habitId}:${targetDate}`;
            const latestTx = nextProgress.transactions.find((t) => t.eventKey === txKey);
            if (!latestTx || latestTx.type === 'reversal') {
              const nextXP = nextProgress.totalXP + xp;
              nextProgress = {
                ...nextProgress,
                totalXP: nextXP,
                currentLevel: computeLevelInfo(nextXP).level,
                coins: nextProgress.coins + coins,
                transactions: [
                  {
                    transactionId: makeId('tx'),
                    title: `Completed "${habit.title}"`,
                    type: 'earn' as const,
                    xpDelta: xp,
                    coinsDelta: coins,
                    eventKey: txKey,
                    timestamp: nowIso,
                  },
                  ...nextProgress.transactions,
                ].slice(0, 200),
              };
            }
          } else {
            // Undo accidental completion & reverse exact earned rewards
            nextCompletions[existingIdx] = {
              ...existing,
              completionStatus: 'undone',
              timestamp: nowIso,
            };
            const txKey = `habit:${habitId}:${targetDate}`;
            const latestTx = nextProgress.transactions.find((t) => t.eventKey === txKey);
            if (latestTx && latestTx.type === 'earn') {
              const nextXP = Math.max(0, nextProgress.totalXP - existing.earnedXP);
              nextProgress = {
                ...nextProgress,
                totalXP: nextXP,
                currentLevel: computeLevelInfo(nextXP).level,
                coins: Math.max(0, nextProgress.coins - existing.earnedCoins),
                transactions: [
                  {
                    transactionId: makeId('tx'),
                    title: `Undid "${habit.title}"`,
                    type: 'reversal' as const,
                    xpDelta: -existing.earnedXP,
                    coinsDelta: -existing.earnedCoins,
                    eventKey: txKey,
                    timestamp: nowIso,
                  },
                  ...nextProgress.transactions,
                ].slice(0, 200),
              };
            }
          }

          const updatedState = {
            ...prev,
            habitCompletions: nextCompletions,
            progress: nextProgress,
          };
          return {
            ...updatedState,
            progress: recalculateStreaks(updatedState, getLocalDateKey(prev.user.timezone)),
          };
        });
      },

      addCustomCategory: (category) => {
        const clean = category.trim();
        if (!clean) return;
        setState((prev) => {
          if (prev.customCategories.includes(clean)) return prev;
          return { ...prev, customCategories: [...prev.customCategories, clean] };
        });
      },

      // --- SLEEP ---
      addSleepRecord: (input) => {
        setState((prev) => {
          const record: SleepRecord = {
            ...input,
            sleepId: makeId('sleep'),
            userId: prev.user.userId,
          };
          const nextProgress = applyRewardOnce(
            prev.progress,
            `sleep:${input.date}`,
            'Logged sleep record',
            10,
            5,
          );
          const next = {
            ...prev,
            sleepRecords: [record, ...prev.sleepRecords],
            progress: nextProgress,
          };
          return {
            ...next,
            progress: recalculateStreaks(next, getLocalDateKey(prev.user.timezone)),
          };
        });
      },

      deleteSleepRecord: (sleepId) => {
        setState((prev) => {
          const next = {
            ...prev,
            sleepRecords: prev.sleepRecords.filter((s) => s.sleepId !== sleepId),
          };
          return {
            ...next,
            progress: recalculateStreaks(next, getLocalDateKey(prev.user.timezone)),
          };
        });
      },

      // --- WATER ---
      addWaterRecord: (amountMl, dateKey) => {
        if (amountMl <= 0) return;
        setState((prev) => {
          const targetDate = dateKey ?? getLocalDateKey(prev.user.timezone);
          const record: WaterRecord = {
            recordId: makeId('water'),
            userId: prev.user.userId,
            amountMl,
            timestamp: new Date().toISOString(),
            date: targetDate,
          };
          const waterRecords = [record, ...prev.waterRecords];
          const todayTotal = waterRecords
            .filter((w) => w.date === targetDate)
            .reduce((sum, w) => sum + w.amountMl, 0);

          let nextProgress = prev.progress;
          if (todayTotal >= prev.user.preferences.dailyWaterTargetMl) {
            nextProgress = applyRewardOnce(
              nextProgress,
              `water-goal:${targetDate}`,
              'Reached daily water target',
              15,
              5,
            );
          }

          return {
            ...prev,
            waterRecords,
            progress: nextProgress,
          };
        });
      },

      updateWaterRecord: (recordId, amountMl) => {
        if (amountMl <= 0) return;
        setState((prev) => ({
          ...prev,
          waterRecords: prev.waterRecords.map((w) =>
            w.recordId === recordId ? { ...w, amountMl } : w,
          ),
        }));
      },

      deleteWaterRecord: (recordId) => {
        setState((prev) => ({
          ...prev,
          waterRecords: prev.waterRecords.filter((w) => w.recordId !== recordId),
        }));
      },

      // --- STUDY & EXAMS ---
      addStudySession: (input) => {
        setState((prev) => {
          const nextReviewDate = input.needsReview
            ? addDaysToDateKey(input.date, 1)
            : undefined;
          const session: StudySession = {
            ...input,
            reviewStage: input.needsReview ? 0 : undefined,
            nextReviewDate,
            sessionId: makeId('study'),
            userId: prev.user.userId,
          };
          const nextProgress = applyRewardOnce(
            prev.progress,
            `study:${session.sessionId}`,
            `Study session: ${input.subject}`,
            15,
            5,
          );
          const next = {
            ...prev,
            studySessions: [session, ...prev.studySessions],
            progress: nextProgress,
          };
          return {
            ...next,
            progress: recalculateStreaks(next, getLocalDateKey(prev.user.timezone)),
          };
        });
      },

      deleteStudySession: (sessionId) => {
        setState((prev) => {
          const next = {
            ...prev,
            studySessions: prev.studySessions.filter((s) => s.sessionId !== sessionId),
          };
          return {
            ...next,
            progress: recalculateStreaks(next, getLocalDateKey(prev.user.timezone)),
          };
        });
      },

      advanceStudyReview: (sessionId) => {
        setState((prev) => {
          const today = getLocalDateKey(prev.user.timezone);
          const intervals = [3, 7];
          return {
            ...prev,
            studySessions: prev.studySessions.map((s) => {
              if (s.sessionId !== sessionId) return s;
              const currentStage = s.reviewStage ?? 0;
              if (currentStage >= intervals.length) {
                return {
                  ...s,
                  needsReview: false,
                  reviewStage: 3,
                  nextReviewDate: undefined,
                };
              }
              const nextDays = intervals[currentStage];
              return {
                ...s,
                reviewStage: currentStage + 1,
                nextReviewDate: addDaysToDateKey(today, nextDays),
              };
            }),
          };
        });
      },

      addCustomSubject: (subject) => {
        const clean = subject.trim();
        if (!clean) return;
        setState((prev) => {
          if (prev.customSubjects.includes(clean)) return prev;
          return { ...prev, customSubjects: [...prev.customSubjects, clean] };
        });
      },

      addExamDeadline: (input) => {
        setState((prev) => ({
          ...prev,
          examDeadlines: [
            {
              ...input,
              examId: makeId('exam'),
              userId: prev.user.userId,
              completed: false,
            },
            ...prev.examDeadlines,
          ],
        }));
      },

      toggleExamCompleted: (examId) => {
        setState((prev) => ({
          ...prev,
          examDeadlines: prev.examDeadlines.map((ex) =>
            ex.examId === examId ? { ...ex, completed: !ex.completed } : ex,
          ),
        }));
      },

      deleteExamDeadline: (examId) => {
        setState((prev) => ({
          ...prev,
          examDeadlines: prev.examDeadlines.filter((ex) => ex.examId !== examId),
        }));
      },

      // --- FITNESS ---
      addFitnessRecord: (input) => {
        setState((prev) => {
          const record: FitnessRecord = {
            ...input,
            activityId: makeId('fit'),
            userId: prev.user.userId,
          };
          const nextProgress = applyRewardOnce(
            prev.progress,
            `fitness:${record.activityId}`,
            `Workout: ${input.exerciseName}`,
            15,
            5,
          );
          const next = {
            ...prev,
            fitnessRecords: [record, ...prev.fitnessRecords],
            progress: nextProgress,
          };
          return {
            ...next,
            progress: recalculateStreaks(next, getLocalDateKey(prev.user.timezone)),
          };
        });
      },

      deleteFitnessRecord: (activityId) => {
        setState((prev) => {
          const next = {
            ...prev,
            fitnessRecords: prev.fitnessRecords.filter((f) => f.activityId !== activityId),
          };
          return {
            ...next,
            progress: recalculateStreaks(next, getLocalDateKey(prev.user.timezone)),
          };
        });
      },

      addCustomFitnessType: (activityType) => {
        const clean = activityType.trim();
        if (!clean) return;
        setState((prev) => {
          if (prev.user.preferences.customFitnessTypes.includes(clean)) return prev;
          return {
            ...prev,
            user: {
              ...prev.user,
              preferences: {
                ...prev.user.preferences,
                customFitnessTypes: [...prev.user.preferences.customFitnessTypes, clean],
              },
            },
          };
        });
      },

      // --- DAILY ROUTINE ---
      addRoutineActivity: (input) => {
        setState((prev) => ({
          ...prev,
          routineActivities: [
            ...prev.routineActivities,
            {
              ...input,
              routineId: makeId('rt'),
              userId: prev.user.userId,
              order: prev.routineActivities.length,
              completedDates: [],
            },
          ],
        }));
      },

      updateRoutineActivity: (routineId, patch) => {
        setState((prev) => ({
          ...prev,
          routineActivities: prev.routineActivities.map((r) =>
            r.routineId === routineId ? { ...r, ...patch } : r,
          ),
        }));
      },

      deleteRoutineActivity: (routineId) => {
        setState((prev) => ({
          ...prev,
          routineActivities: prev.routineActivities.filter(
            (r) => r.routineId !== routineId,
          ),
        }));
      },

      toggleRoutineCompletion: (routineId, dateKey) => {
        setState((prev) => {
          const targetDate = dateKey ?? getLocalDateKey(prev.user.timezone);
          const item = prev.routineActivities.find(
            (r) => r.routineId === routineId,
          );
          if (!item) return prev;
          const already = item.completedDates.includes(targetDate);
          const nextRoutine = prev.routineActivities.map((r) =>
            r.routineId === routineId
              ? {
                  ...r,
                  completedDates: already
                    ? r.completedDates.filter((d) => d !== targetDate)
                    : [...r.completedDates, targetDate],
                }
              : r,
          );
          const nextProgress = !already
            ? applyRewardOnce(
                prev.progress,
                `routine:${routineId}:${targetDate}`,
                `Completed routine "${item.title}"`,
                5,
                2,
              )
            : prev.progress;
          return {
            ...prev,
            routineActivities: nextRoutine,
            progress: nextProgress,
          };
        });
      },

      loadStarterRoutine: () => {
        const starter: Array<{ title: string; time: string; durationMinutes: number }> = [
          { title: 'Wake up & Hydrate', time: '06:00', durationMinutes: 15 },
          { title: 'Morning Exercise', time: '06:30', durationMinutes: 45 },
          { title: 'Deep Study Block', time: '09:00', durationMinutes: 90 },
          { title: 'Lunch & Recharge', time: '13:00', durationMinutes: 45 },
          { title: 'Practice & Projects', time: '16:00', durationMinutes: 90 },
          { title: 'Wind Down & Sleep Prep', time: '22:00', durationMinutes: 30 },
        ];
        setState((prev) => ({
          ...prev,
          routineActivities: starter.map((s, idx) => ({
            routineId: makeId('rt'),
            userId: prev.user.userId,
            title: s.title,
            time: s.time,
            durationMinutes: s.durationMinutes,
            repeatDays: [0, 1, 2, 3, 4, 5, 6],
            order: idx,
            completedDates: [],
          })),
        }));
      },

      // --- PERSONAL JOURNAL ---
      upsertJournalEntry: (input) => {
        setState((prev) => {
          const existingIdx = prev.journalEntries.findIndex(
            (j) => j.date === input.date,
          );
          const nowIso = new Date().toISOString();
          let nextEntries = [...prev.journalEntries];
          if (existingIdx >= 0) {
            nextEntries[existingIdx] = {
              ...nextEntries[existingIdx],
              ...input,
              updatedAt: nowIso,
            };
          } else {
            nextEntries = [
              {
                ...input,
                entryId: makeId('jrnl'),
                userId: prev.user.userId,
                updatedAt: nowIso,
              },
              ...nextEntries,
            ];
          }
          const nextProgress = applyRewardOnce(
            prev.progress,
            `journal:${input.date}`,
            `Daily journal reflection (${input.date})`,
            10,
            5,
          );
          return {
            ...prev,
            journalEntries: nextEntries,
            progress: nextProgress,
          };
        });
      },

      deleteJournalEntry: (entryId) => {
        setState((prev) => ({
          ...prev,
          journalEntries: prev.journalEntries.filter((j) => j.entryId !== entryId),
        }));
      },
    };
  }, [state, effectiveReducedMotion]);

  return <LifeOSContext.Provider value={value}>{children}</LifeOSContext.Provider>;
}

export function useLifeOS(): LifeOSContextValue {
  const ctx = useContext(LifeOSContext);
  if (!ctx) {
    throw new Error('useLifeOS must be used within a LifeOSProvider');
  }
  return ctx;
}
