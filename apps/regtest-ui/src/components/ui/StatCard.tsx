import type { StatItem } from '@/types/dashboard';

interface StatCardProps {
  stat: StatItem;
}

export function StatCard({ stat }: StatCardProps) {
  return (
    <div className="flex flex-col gap-1 px-4 py-3">
      <span className="text-[11px] font-normal uppercase tracking-[0.4em] text-text-muted">
        {stat.label}
      </span>
      <span className={`text-[20px] font-bold tracking-[0.05em] ${stat.colorClass}`}>
        {stat.value}
      </span>
    </div>
  );
}
