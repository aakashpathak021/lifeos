import { Bell } from 'lucide-react';
import { ModuleOverviewCard } from '../components/ui/ModuleOverviewCard';
import { useLifeOS } from '../store/LifeOSContext';

export function AlarmsPage() {
  const { state } = useLifeOS();
  return (
    <ModuleOverviewCard
      icon={Bell}
      title="Alarms & Reminders"
      phase={4}
      summary="Create recurring reminders for habits and routine blocks using Web Notifications and in-app fallback timers."
      savedCountLabel="Configured Alarms"
      savedCount={state.alarms.length}
      capabilities={[
        'One-time, daily, weekly, and custom-weekday alarm schedules',
        'Link alarms to habits or daily routine activities',
        'Enable, disable, snooze, and preview upcoming reminders',
        'Web Notifications API integration with clear browser limitation guidance',
      ]}
    />
  );
}
