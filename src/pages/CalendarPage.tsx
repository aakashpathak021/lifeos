import { CalendarDays } from 'lucide-react';
import { ModuleOverviewCard } from '../components/ui/ModuleOverviewCard';
import { useLifeOS } from '../store/LifeOSContext';

export function CalendarPage() {
  const { state } = useLifeOS();
  return (
    <ModuleOverviewCard
      icon={CalendarDays}
      title="Calendar & Activity History"
      phase={6}
      summary="Inspect monthly completions, study/sleep/fitness/water logs, and a contribution heatmap across calendar dates."
      savedCountLabel="Habit Completions"
      savedCount={state.habitCompletions.length}
      capabilities={[
        'Monthly calendar highlighting today and completed vs. missed vs. unscheduled days',
        'GitHub-style contribution heatmap reflecting real activity intensity',
        'Date inspector showing all habits, sleep, study, fitness, and water logs',
        'Time-zone-preserving local calendar date indexing',
      ]}
    />
  );
}
