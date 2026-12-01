import { Flame } from 'lucide-react';
import { ModuleOverviewCard } from '../components/ui/ModuleOverviewCard';
import { useLifeOS } from '../store/LifeOSContext';

export function StreaksPage() {
  const { state } = useLifeOS();
  return (
    <ModuleOverviewCard
      icon={Flame}
      title="Streak Center"
      phase={5}
      summary="Monitor daily habit, weekly habit, study, sleep, fitness, and overall consistency streaks with milestone badges."
      savedCountLabel="Streak Freezes"
      savedCount={state.progress.streakFreezesAvailable}
      capabilities={[
        'Time-zone and schedule-aware streak calculations (non-scheduled days safe)',
        'Milestones at 3, 7, 14, 30, 60, 100, and 365 days',
        'Auditable corrections and transparent streak-freeze rules',
        'Current streak vs. longest streak history across all modules',
      ]}
    />
  );
}
