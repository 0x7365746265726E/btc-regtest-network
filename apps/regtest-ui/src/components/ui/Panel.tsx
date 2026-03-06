import type { ReactNode } from 'react';

interface PanelProps {
  title: string;
  rightLabel?: string;
  children: ReactNode;
}

export function Panel({ title, rightLabel, children }: PanelProps) {
  return (
    <div className="border border-border-base">
      <div className="flex items-center justify-between border-b border-border-base px-4 py-2">
        <span className="text-[11px] font-bold uppercase tracking-[0.4em] text-text-muted">
          {title}
        </span>
        {rightLabel && (
          <span className="text-[11px] uppercase tracking-[0.3em] text-text-muted">
            {rightLabel}
          </span>
        )}
      </div>
      <div>{children}</div>
    </div>
  );
}
