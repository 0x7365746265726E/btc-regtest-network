import type { StatItem } from '@/types/dashboard';
import { StatCard } from '@/components/ui/StatCard';

interface StatsRowProps {
  stats: StatItem[];
}

export function StatsRow({ stats }: StatsRowProps) {
  return (
    <div className="grid grid-cols-2 border border-border-base divide-x divide-y divide-border-base lg:grid-cols-4 lg:divide-y-0">
      {stats.map((stat) => (
        <StatCard key={stat.label} stat={stat} />
      ))}
    </div>
  );
}
