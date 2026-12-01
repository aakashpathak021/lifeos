export type ThemeMode = 'dark' | 'light';

export type HabitCategory =
  | 'Health'
  | 'Fitness'
  | 'Education'
  | 'Productivity'
  | 'Personal Development'
  | 'Finance'
  | 'Lifestyle'
  | 'Mental Wellness'
  | string;

export type HabitFrequency = 'daily' | 'selected_days' | 'weekly';
export type HabitDifficulty = 'easy' | 'medium' | 'hard';
export type HabitStatus = 'active' | 'paused' | 'archived';

export type SleepQuality = 'Excellent' | 'Good' | 'Average' | 'Poor';

export interface PomodoroSettings {
  studyMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  sessionsBeforeLongBreak: number;
}

export interface UserPreferences {
  theme: ThemeMode;
  reducedMotion: boolean;
  enable3DEffects: boolean;
  // Water settings
  dailyWaterTargetMl: number;
  waterQuickAddAmountsMl: number[];
  waterUnit: 'ml' | 'oz';
  waterRemindersEnabled: boolean;
  waterReminderIntervalMinutes: number;
  // Study settings
  dailyStudyTargetMinutes: number;
  weeklyStudyTargetMinutes: number;
  pomodoro: PomodoroSettings;
  // Fitness settings
  dailyFitnessTargetMinutes: number;
  weeklyFitnessTargetMinutes: number;
  customFitnessTypes: string[];
  // Sleep settings
  targetBedtime: string;
  targetWakeupTime: string;
  sleepGoalHours: number;
  sleepWindDownMinutes: number;
  sleepRemindersEnabled: boolean;
  // Alarm & system defaults
  notificationsEnabled: boolean;
  defaultSnoozeMinutes: number;
  defaultAlarmSound: string;
}

export interface UserProfile {
  userId: string;
  name: string;
  email: string;
  profilePicture: string;
  timezone: string;
  preferences: UserPreferences;
  createdAt: string;
}

export interface Habit {
  habitId: string;
  userId: string;
  title: string;
  description: string;
  category: HabitCategory;
  customIcon: string;
  color: string;
  startDate: string;
  targetTime: string;
  frequency: HabitFrequency;
  scheduledDays: number[]; // 0 (Sun) - 6 (Sat)
  weeklyGoalCount: number;
  reminderTime?: string;
  difficulty: HabitDifficulty;
  notes?: string;
  xpValue: number;
  coinValue: number;
  status: HabitStatus;
  createdAt: string;
}

export interface HabitCompletion {
  completionId: string;
  userId: string;
  habitId: string;
  completionDate: string; // YYYY-MM-DD in user timezone
  completionStatus: 'completed' | 'undone';
  earnedXP: number;
  earnedCoins: number;
  timestamp: string;
}

export interface SleepRecord {
  sleepId: string;
  userId: string;
  bedtime: string; // HH:mm
  wakeupTime: string; // HH:mm
  durationMinutes: number;
  sleepQuality: SleepQuality;
  date: string; // YYYY-MM-DD (wake-up calendar date)
  notes?: string;
}

export interface StudySession {
  sessionId: string;
  userId: string;
  subject: string;
  topic: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  notes?: string;
  mode: 'timer' | 'pomodoro' | 'manual';
  date: string; // YYYY-MM-DD
  needsReview?: boolean;
  reviewStage?: number; // 0 = 1d, 1 = 3d, 2 = 7d, 3 = mastered
  nextReviewDate?: string; // YYYY-MM-DD
}

export interface ExamDeadline {
  examId: string;
  userId: string;
  title: string;
  subject: string;
  dueDate: string; // YYYY-MM-DD
  targetHours: number;
  notes?: string;
  completed: boolean;
}

export interface FitnessRecord {
  activityId: string;
  userId: string;
  exerciseName: string;
  category: string;
  durationMinutes: number;
  date: string; // YYYY-MM-DD
  notes?: string;
}

export interface WaterRecord {
  recordId: string;
  userId: string;
  amountMl: number;
  timestamp: string;
  date: string; // YYYY-MM-DD
}

export interface RoutineActivity {
  routineId: string;
  userId: string;
  title: string;
  time: string; // HH:mm
  durationMinutes: number;
  repeatDays: number[];
  associatedHabitId?: string;
  order: number;
  completedDates: string[];
}

export interface Alarm {
  alarmId: string;
  userId: string;
  title: string;
  description?: string;
  associatedHabitId?: string;
  associatedRoutineId?: string;
  alarmTime: string; // HH:mm
  repeatType: 'once' | 'daily' | 'weekly' | 'custom';
  repeatDays: number[];
  sound: string;
  snoozeDuration: number;
  enabled: boolean;
}

export interface Reward {
  rewardId: string;
  userId: string;
  title: string;
  description: string;
  rewardType: 'shop' | 'personal';
  costCoins?: number;
  unlockCondition: string;
  unlockedAt?: string;
  purchasedAt?: string;
}

export interface RewardTransaction {
  transactionId: string;
  title: string;
  type: 'earn' | 'spend' | 'reversal';
  coinsDelta: number;
  xpDelta: number;
  eventKey: string; // prevents duplicate awards
  timestamp: string;
}

export interface AchievementState {
  achievementId: string;
  title: string;
  description: string;
  unlockedAt?: string;
}

export interface UserProgress {
  userId: string;
  totalXP: number;
  currentLevel: number;
  coins: number;
  achievements: AchievementState[];
  currentStreaks: Record<string, number>;
  longestStreaks: Record<string, number>;
  streakFreezesAvailable: number;
  transactions: RewardTransaction[];
}

export interface JournalEntry {
  entryId: string;
  userId: string;
  date: string; // YYYY-MM-DD
  mood: 'Energized' | 'Focused' | 'Calm' | 'Tired' | 'Stressed';
  achievements: string;
  wentWell: string;
  improveTomorrow: string;
  content: string;
  updatedAt: string;
}

export interface LifeOSState {
  schemaVersion: number;
  user: UserProfile;
  habits: Habit[];
  habitCompletions: HabitCompletion[];
  sleepRecords: SleepRecord[];
  studySessions: StudySession[];
  examDeadlines: ExamDeadline[];
  fitnessRecords: FitnessRecord[];
  waterRecords: WaterRecord[];
  routineActivities: RoutineActivity[];
  alarms: Alarm[];
  rewards: Reward[];
  progress: UserProgress;
  journalEntries: JournalEntry[];
  customCategories: string[];
  customSubjects: string[];
}
