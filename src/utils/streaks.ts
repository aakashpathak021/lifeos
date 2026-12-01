import type { Habit, HabitCompletion } from '../types/lifeos';
import { addDaysToDateKey, getWeekdayFromDateKey } from './dates';

/**
 * Determines whether a habit is scheduled on a given YYYY-MM-DD date.
 */
export function isHabitScheduledOnDate(habit: Habit, dateKey: string): boolean {
  if (dateKey < habit.startDate) return false;
  if (habit.frequency === 'daily') return true;
  if (habit.frequency === 'selected_days') {
    const weekday = getWeekdayFromDateKey(dateKey);
    return habit.scheduledDays.includes(weekday);
  }
  // Weekly-goal habits can be worked on any day of the week
  return true;
}

/**
 * Computes current and longest streak for a habit based on completed dates and its schedule.
 * Non-scheduled days do not break streaks (PRD Section 11.3).
 */
export function computeHabitStreaks(
  habit: Habit,
  completions: HabitCompletion[],
  todayKey: string,
): { current: number; longest: number } {
  const completedDates = new Set(
    completions
      .filter((c) => c.habitId === habit.habitId && c.completionStatus === 'completed')
      .map((c) => c.completionDate),
  );

  if (completedDates.size === 0) {
    return { current: 0, longest: 0 };
  }

  // Weekly-frequency habit streak counts consecutive weeks meeting weeklyGoalCount
  if (habit.frequency === 'weekly') {
    return computeWeeklyHabitStreaks(habit, completedDates, todayKey);
  }

  // Walk forward from startDate to todayKey to compute longest streak
  const earliest = [habit.startDate, ...Array.from(completedDates)].sort()[0];
  let cursor = earliest;
  let running = 0;
  let longest = 0;

  while (cursor <= todayKey) {
    if (isHabitScheduledOnDate(habit, cursor)) {
      if (completedDates.has(cursor)) {
        running += 1;
        if (running > longest) longest = running;
      } else if (cursor < todayKey) {
        // Missed scheduled day before today breaks the streak; today not yet completed doesn't reset running until tomorrow
        running = 0;
      }
    }
    cursor = addDaysToDateKey(cursor, 1);
  }

  // Current streak walks backwards from todayKey (allowing today to be pending)
  let current = 0;
  let back = todayKey;
  let checkedDays = 0;
  while (back >= earliest && checkedDays < 3660) {
    if (isHabitScheduledOnDate(habit, back)) {
      if (completedDates.has(back)) {
        current += 1;
      } else if (back === todayKey) {
        // Today still in progress — skip without breaking
      } else {
        break;
      }
    }
    back = addDaysToDateKey(back, -1);
    checkedDays += 1;
  }

  return { current, longest: Math.max(longest, current) };
}

function getWeekStartKey(dateKey: string): string {
  const wd = getWeekdayFromDateKey(dateKey); // 0 = Sun
  return addDaysToDateKey(dateKey, -wd);
}

function computeWeeklyHabitStreaks(
  habit: Habit,
  completedDates: Set<string>,
  todayKey: string,
): { current: number; longest: number } {
  const countsByWeek = new Map<string, number>();
  for (const d of completedDates) {
    const wk = getWeekStartKey(d);
    countsByWeek.set(wk, (countsByWeek.get(wk) ?? 0) + 1);
  }

  const currentWeek = getWeekStartKey(todayKey);
  const startWeek = getWeekStartKey(habit.startDate);
  let cursor = startWeek;
  let running = 0;
  let longest = 0;

  while (cursor <= currentWeek) {
    const count = countsByWeek.get(cursor) ?? 0;
    if (count >= habit.weeklyGoalCount) {
      running += 1;
      if (running > longest) longest = running;
    } else if (cursor < currentWeek) {
      running = 0;
    }
    cursor = addDaysToDateKey(cursor, 7);
  }

  let current = 0;
  let back = currentWeek;
  while (back >= startWeek) {
    const count = countsByWeek.get(back) ?? 0;
    if (count >= habit.weeklyGoalCount) {
      current += 1;
    } else if (back === currentWeek) {
      // Current week still in progress
    } else {
      break;
    }
    back = addDaysToDateKey(back, -7);
  }

  return { current, longest: Math.max(longest, current) };
}

/**
 * Computes consecutive day streak for any set of YYYY-MM-DD dates (used by Sleep, Study, Fitness).
 */
export function computeDateSetStreak(
  dates: string[],
  todayKey: string,
): { current: number; longest: number } {
  const unique = Array.from(new Set(dates)).sort();
  if (unique.length === 0) return { current: 0, longest: 0 };

  const set = new Set(unique);
  let longest = 0;
  let running = 0;
  let prev = '';

  for (const d of unique) {
    if (prev && addDaysToDateKey(prev, 1) === d) {
      running += 1;
    } else {
      running = 1;
    }
    if (running > longest) longest = running;
    prev = d;
  }

  let current = 0;
  let cursor = set.has(todayKey) ? todayKey : addDaysToDateKey(todayKey, -1);
  while (set.has(cursor)) {
    current += 1;
    cursor = addDaysToDateKey(cursor, -1);
  }

  return { current, longest: Math.max(longest, current) };
}
