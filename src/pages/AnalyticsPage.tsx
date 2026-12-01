import { BarChart3 } from 'lucide-react';
import { ModuleOverviewCard } from '../components/ui/ModuleOverviewCard';
import { useLifeOS } from '../store/LifeOSContext';

export function AnalyticsPage() {
  const { state } = useLifeOS();
  const totalRecords =
    state.habitCompletions.length +
    state.sleepRecords.length +
    state.studySessions.length +
    state.fitnessRecords.length +
    state.waterRecords.length;

  return (
    <ModuleOverviewCard
      icon={BarChart3}
      title="Analytics & Reports"
      phase={6}
      summary="Analyze daily, weekly, and monthly consistency trends calculated strictly from your saved records."
      savedCountLabel="Total Tracked Records"
      savedCount={totalRecords}
      capabilities={[
        'Daily completion percentage, study/workout/sleep duration, and water intake',
        'Weekly consistency scores across habits, study, sleep, and fitness',
        'Monthly longest streak, XP earned, study hours, and top/bottom habits',
        'Interactive Recharts visualizations with date filters and clean empty states',
      ]}
    />
  );
}
