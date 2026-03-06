import type { Block } from '@/types/dashboard';

interface RecentBlocksTableProps {
  blocks: Block[];
}

export function RecentBlocksTable({ blocks }: RecentBlocksTableProps) {
  return (
    <div className="mt-6">
      <div className="flex items-center justify-between border border-b-0 border-border-base px-4 py-2">
        <span className="text-[11px] font-bold uppercase tracking-[0.4em] text-text-muted">
          // RECENT BLOCKS
        </span>
        <span className="text-[11px] uppercase tracking-[0.3em] text-text-muted">
          [{blocks.length} ROWS]
        </span>
      </div>
      <div className="border border-border-base">
        {/* Header */}
        <div className="grid grid-cols-4 border-b border-border-base bg-surface-base px-4 py-2">
          {['HEIGHT', 'HASH', 'TXS', 'TIME'].map((col) => (
            <span key={col} className="text-[10px] font-bold uppercase tracking-[0.4em] text-text-muted">
              {col}
            </span>
          ))}
        </div>
        {/* Rows */}
        <div className="divide-y divide-border-base">
          {blocks.map((block, i) => (
            <div
              key={block.height}
              className={[
                'grid h-10 grid-cols-4 items-center px-4 text-[12px] transition hover:bg-surface-hover hover:border-border-hover',
                i % 2 === 0 ? 'bg-base' : 'bg-surface-base',
              ].join(' ')}
            >
              <span className="font-bold text-status-link">
                #{block.height.toLocaleString()}
              </span>
              <span className="truncate font-mono text-status-link">
                {block.hash.slice(0, 18)}...
              </span>
              <span className="font-bold text-status-pending">
                {block.txCount.toLocaleString()} TX
              </span>
              <span className="text-right text-text-muted">{block.timestamp}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
