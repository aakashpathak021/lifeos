import { Award } from 'lucide-react';
import { ModuleOverviewCard } from '../components/ui/ModuleOverviewCard';
import { useLifeOS } from '../store/LifeOSContext';

export function AchievementsPage() {
  const { state } = useLifeOS();
  const unlockedCount = state.progress.achievements.filter(
    (a) => Boolean(a.unlockedAt),
  ).length;
  return (
    <ModuleOverviewCard
      icon={Award}
      title="Achievements"
      phase={5}
      summary="Track locked and unlocked milestone badges earned through real-life habit, study, fitness, sleep, and hydration consistency."
      savedCountLabel="Unlocked Badges"
      savedCount={unlockedCount}
      capabilities={[
        'Badges including Early Bird, Night Owl, Study Champion, Fitness Warrior',
        'Hydration Hero, 7-Day Warrior, 30-Day Legend, and Consistency Master',
        'Live progress indicators, unlock conditions, and unlock timestamps',
        '3D badge showcase in Phase 2/5 with accessible reduced-motion fallback',
      ]}
    />
  );
}
