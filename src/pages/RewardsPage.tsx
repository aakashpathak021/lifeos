import { ShoppingBag } from 'lucide-react';
import { ModuleOverviewCard } from '../components/ui/ModuleOverviewCard';
import { useLifeOS } from '../store/LifeOSContext';

export function RewardsPage() {
  const { state } = useLifeOS();
  return (
    <ModuleOverviewCard
      icon={ShoppingBag}
      title="Rewards & Shop"
      phase={5}
      summary="Spend earned coins on cosmetic profile themes, dashboard decorations, and streak freezes, or define personal rewards."
      savedCountLabel="Available Coins"
      savedCount={state.progress.coins}
      capabilities={[
        'Cosmetic shop items with coin balance, confirmation, and ledger history',
        'Custom real-life personal rewards tied to your own milestones',
        'Idempotent reward engine preventing duplicate XP or coin grants',
        'Clear transaction history for every earn, spend, and reversal',
      ]}
    />
  );
}
