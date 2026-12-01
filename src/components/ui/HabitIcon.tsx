import {
  BookOpen,
  Brain,
  CheckCircle2,
  Code2,
  Droplets,
  Dumbbell,
  Flame,
  Heart,
  Moon,
  Sparkles,
  Sun,
  Wallet,
} from 'lucide-react';

const ICON_MAP = {
  CheckCircle2,
  Flame,
  BookOpen,
  Dumbbell,
  Droplets,
  Moon,
  Brain,
  Heart,
  Code2,
  Sun,
  Sparkles,
  Wallet,
} as const;

export type HabitIconName = keyof typeof ICON_MAP;

export function HabitIcon({
  name,
  className = 'h-4 w-4',
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICON_MAP[name as HabitIconName] ?? CheckCircle2;
  return <Icon className={className} />;
}
