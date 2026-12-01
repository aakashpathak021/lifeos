import type { LucideIcon } from 'lucide-react';
import {
  Activity,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  CheckSquare,
  Clock,
  Droplets,
  Flame,
  LayoutDashboard,
  Moon,
  NotebookPen,
  Settings,
  ShoppingBag,
  User,
} from 'lucide-react';

export type NavGroupId = 'core' | 'trackers' | 'growth' | 'system';

export interface AppRouteMeta {
  path: string;
  label: string;
  shortLabel?: string;
  description: string;
  icon: LucideIcon;
  group: NavGroupId;
  phase: number;
}

export const NAV_GROUPS: Record<NavGroupId, string> = {
  core: 'Overview & Habits',
  trackers: 'Daily Trackers',
  growth: 'Progress & Insights',
  system: 'Account & System',
};

export const APP_ROUTES: AppRouteMeta[] = [
  {
    path: '/',
    label: 'Dashboard',
    description: 'Complete overview of your day, streaks, XP, and daily targets',
    icon: LayoutDashboard,
    group: 'core',
    phase: 2,
  },
  {
    path: '/habits',
    label: 'My Habits',
    shortLabel: 'Habits',
    description: 'Create, schedule, complete, and manage daily or weekly habits',
    icon: CheckSquare,
    group: 'core',
    phase: 3,
  },
  {
    path: '/routine',
    label: 'Daily Routine',
    shortLabel: 'Routine',
    description: 'Build your personal daily schedule on a visual timeline',
    icon: Clock,
    group: 'core',
    phase: 3,
  },
  {
    path: '/alarms',
    label: 'Alarms & Reminders',
    shortLabel: 'Alarms',
    description: 'Scheduled reminders, snooze controls, and Web Notifications',
    icon: Bell,
    group: 'core',
    phase: 4,
  },
  {
    path: '/sleep',
    label: 'Sleep Tracker',
    shortLabel: 'Sleep',
    description: 'Record sleep schedules, quality ratings, and consistency',
    icon: Moon,
    group: 'trackers',
    phase: 3,
  },
  {
    path: '/study',
    label: 'Study Tracker',
    shortLabel: 'Study',
    description: 'Live study sessions, subject tracking, and Pomodoro timer',
    icon: BookOpen,
    group: 'trackers',
    phase: 3,
  },
  {
    path: '/fitness',
    label: 'Fitness Tracker',
    shortLabel: 'Fitness',
    description: 'Manual workout logging, weekly targets, and activity streaks',
    icon: Activity,
    group: 'trackers',
    phase: 3,
  },
  {
    path: '/water',
    label: 'Water Tracker',
    shortLabel: 'Water',
    description: 'Daily hydration intake logs against your personal target',
    icon: Droplets,
    group: 'trackers',
    phase: 3,
  },
  {
    path: '/streaks',
    label: 'Streak Center',
    shortLabel: 'Streaks',
    description: 'Habit, category, and overall consistency streaks with milestones',
    icon: Flame,
    group: 'growth',
    phase: 5,
  },
  {
    path: '/rewards',
    label: 'Rewards & Shop',
    shortLabel: 'Rewards',
    description: 'Spend coins on cosmetic themes, streak freezes, and personal rewards',
    icon: ShoppingBag,
    group: 'growth',
    phase: 5,
  },
  {
    path: '/achievements',
    label: 'Achievements',
    description: 'Unlockable badges and milestone progress',
    icon: Award,
    group: 'growth',
    phase: 5,
  },
  {
    path: '/calendar',
    label: 'Calendar',
    description: 'Monthly activity calendar and contribution heatmap',
    icon: CalendarDays,
    group: 'growth',
    phase: 6,
  },
  {
    path: '/analytics',
    label: 'Analytics',
    description: 'Daily, weekly, and monthly productivity trends from saved data',
    icon: BarChart3,
    group: 'growth',
    phase: 6,
  },
  {
    path: '/journal',
    label: 'Personal Journal',
    shortLabel: 'Journal',
    description: 'Daily reflections, mood tracking, and private historical entries',
    icon: NotebookPen,
    group: 'growth',
    phase: 3,
  },
  {
    path: '/profile',
    label: 'Profile',
    description: 'Personal details, level standing, and timezone configuration',
    icon: User,
    group: 'system',
    phase: 1,
  },
  {
    path: '/settings',
    label: 'Settings',
    description: 'Themes, reduced-motion, targets, Pomodoro defaults, and data export',
    icon: Settings,
    group: 'system',
    phase: 1,
  },
];

export function getRouteMeta(pathname: string): AppRouteMeta {
  return APP_ROUTES.find((r) => r.path === pathname) ?? APP_ROUTES[0];
}
