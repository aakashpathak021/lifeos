import type { AchievementState, LifeOSState } from '../types/lifeos';
import { LIFEOS_SCHEMA_VERSION } from './storage';

export const DEFAULT_HABIT_CATEGORIES = [
  'Health',
  'Fitness',
  'Education',
  'Productivity',
  'Personal Development',
  'Finance',
  'Lifestyle',
  'Mental Wellness',
] as const;

export const DEFAULT_STUDY_SUBJECTS = [
  'Programming',
  'Mathematics',
  'Computer Science',
  'Electronics',
  'General Studies',
] as const;

export const DEFAULT_FITNESS_TYPES = [
  'Running',
  'Walking',
  'Gym',
  'Cycling',
  'Push-ups',
  'Stretching',
  'Yoga',
] as const;

export const HABIT_ICON_OPTIONS = [
  'CheckCircle2',
  'Flame',
  'BookOpen',
  'Dumbbell',
  'Droplets',
  'Moon',
  'Brain',
  'Heart',
  'Code2',
  'Sun',
  'Sparkles',
  'Wallet',
] as const;

export const HABIT_COLOR_OPTIONS = [
  { name: 'Sky', value: '#38bdf8' },
  { name: 'Indigo', value: '#818cf8' },
  { name: 'Emerald', value: '#34d399' },
  { name: 'Amber', value: '#fbbf24' },
  { name: 'Rose', value: '#fb7185' },
  { name: 'Violet', value: '#a78bfa' },
  { name: 'Cyan', value: '#22d3ee' },
] as const;

export const LEVEL_DEFINITIONS = [
  { level: 1, name: 'Beginner', minXP: 0 },
  { level: 2, name: 'Starter', minXP: 100 },
  { level: 3, name: 'Disciplined', minXP: 300 },
  { level: 4, name: 'Consistent', minXP: 650 },
  { level: 5, name: 'Dedicated', minXP: 1200 },
  { level: 6, name: 'Productivity Master', minXP: 2000 },
] as const;

export const DEFAULT_ACHIEVEMENTS: AchievementState[] = [
  {
    achievementId: 'early-bird',
    title: 'Early Bird',
    description: 'Complete a morning habit or wake up on target.',
  },
  {
    achievementId: 'night-owl',
    title: 'Night Owl',
    description: 'Log an evening study or reflection session.',
  },
  {
    achievementId: 'study-champion',
    title: 'Study Champion',
    description: 'Complete 10 tracked study sessions.',
  },
  {
    achievementId: 'fitness-warrior',
    title: 'Fitness Warrior',
    description: 'Log 10 workout activities.',
  },
  {
    achievementId: 'hydration-hero',
    title: 'Hydration Hero',
    description: 'Reach your personal daily water target 7 times.',
  },
  {
    achievementId: 'streak-7',
    title: '7-Day Warrior',
    description: 'Maintain a 7-day habit or consistency streak.',
  },
  {
    achievementId: 'streak-30',
    title: '30-Day Legend',
    description: 'Maintain a 30-day habit or consistency streak.',
  },
  {
    achievementId: 'consistency-master',
    title: 'Consistency Master',
    description: 'Reach Level 6 (Productivity Master).',
  },
];

export function createInitialLifeOSState(): LifeOSState {
  const detectedTimezone =
    Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const nowIso = new Date().toISOString();

  return {
    schemaVersion: LIFEOS_SCHEMA_VERSION,
    user: {
      userId: 'local-user-1',
      name: 'Alex Morgan',
      email: 'alex@lifeos.local',
      profilePicture: '',
      timezone: detectedTimezone,
      preferences: {
        theme: 'dark',
        reducedMotion: false,
        enable3DEffects: true,
        dailyWaterTargetMl: 2500,
        waterQuickAddAmountsMl: [250, 500, 750],
        waterUnit: 'ml',
        waterRemindersEnabled: false,
        waterReminderIntervalMinutes: 120,
        dailyStudyTargetMinutes: 120,
        weeklyStudyTargetMinutes: 600,
        pomodoro: {
          studyMinutes: 25,
          shortBreakMinutes: 5,
          longBreakMinutes: 15,
          sessionsBeforeLongBreak: 4,
        },
        dailyFitnessTargetMinutes: 30,
        weeklyFitnessTargetMinutes: 180,
        customFitnessTypes: [],
        targetBedtime: '22:30',
        targetWakeupTime: '06:00',
        sleepGoalHours: 8,
        sleepWindDownMinutes: 30,
        sleepRemindersEnabled: false,
        notificationsEnabled: false,
        defaultSnoozeMinutes: 5,
        defaultAlarmSound: 'Chime',
      },
      createdAt: nowIso,
    },
    habits: [],
    habitCompletions: [],
    sleepRecords: [],
    studySessions: [],
    examDeadlines: [],
    fitnessRecords: [],
    waterRecords: [],
    routineActivities: [],
    alarms: [],
    rewards: [],
    progress: {
      userId: 'local-user-1',
      totalXP: 0,
      currentLevel: 1,
      coins: 0,
      achievements: DEFAULT_ACHIEVEMENTS,
      currentStreaks: {},
      longestStreaks: {},
      streakFreezesAvailable: 1,
      transactions: [],
    },
    journalEntries: [],
    customCategories: [],
    customSubjects: [],
  };
}
