import type { ReactNode } from 'react';

interface DetailRow {
  key: string;
  value: ReactNode;
}

interface DetailTableProps {
  rows: DetailRow[];
}

export function DetailTable({ rows }: DetailTableProps) {
  return (
    <div className="border border-border-base divide-y divide-border-base">
      {rows.map((row) => (
        <div
          key={row.key}
          className="grid grid-cols-[128px_1fr] min-h-10 items-center"
        >
          <span className="px-4 text-right text-[11px] uppercase tracking-[0.3em] text-text-muted">
            {row.key}
          </span>
          <span className="px-4 text-[12px] text-text-primary break-all">
            {row.value}
          </span>
        </div>
      ))}
    </div>
  );
}
