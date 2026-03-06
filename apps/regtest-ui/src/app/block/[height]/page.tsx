import { notFound } from 'next/navigation';
import BlockSidebar from '@/components/shell/BlockSidebar';
import { TxList } from './TxList';
import type { ApiBlock } from '@/types/api';

const BASE = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3030').replace(/\/$/, '');

async function fetchJSON<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${BASE}${path}`, { cache: 'no-store' });
    if (!res.ok) return null;
    return res.json() as Promise<T>;
  } catch {
    return null;
  }
}

function formatBytes(n: number) {
  return n.toLocaleString() + ' B';
}

function formatTime(unix: number) {
  return new Date(unix * 1000).toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
}

function timeAgo(unix: number): string {
  const diff = Math.floor(Date.now() / 1000) - unix;
  if (diff < 5) return 'just now';
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function KeyCell({ label }: { label: string }) {
  return (
    <div className="w-[200px] min-w-[200px] h-full flex items-center px-3 bg-[#18181b] border-r border-border-base text-[12px] uppercase text-text-muted">
      {label}
    </div>
  );
}

function ValCell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex-1 flex items-center px-3 text-[12px] text-text-primary">
      {children}
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center min-h-10 border-b border-border-base">
      <KeyCell label={label} />
      <ValCell>{children}</ValCell>
    </div>
  );
}

export default async function BlockDetailPage({
  params,
}: {
  params: Promise<{ height: string }>;
}) {
  const { height } = await params;

  const block = await fetchJSON<ApiBlock>(`/api/blocks/${height}`);
  if (!block) notFound();

  const truncatedHash = `${block.id.slice(0, 22)}...${block.id.slice(-4)}`;
  const bitsHex = block.bits.toString(16);

  return (
    <main className="bg-base text-text-primary flex">
      <BlockSidebar />
      <div className="flex-1 flex flex-col min-h-screen">

        {/* Block Header */}
        <div className="px-6 py-6 flex flex-col gap-2 border-b border-border-base bg-[#080808]">
          <div className="flex items-baseline gap-3">
            <span className="text-[30px] font-bold tracking-[-0.025em] leading-[36px] text-text-primary">
              BLOCK_DETAIL
            </span>
            <span className="text-[30px] font-bold tracking-[-0.025em] leading-[36px] text-status-link">
              #{Number(height).toLocaleString()}
            </span>
            <span className="text-[12px] font-normal uppercase tracking-[0.1em] leading-[16px] text-text-muted">
              [CONFIRMED]
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[12px] text-text-muted">HASH:</span>
            <span className="text-[12px] text-[#d4d4d8] font-mono">{truncatedHash}</span>
          </div>
        </div>

        {/* Detail Table */}
        <div>
          <Row label="TIMESTAMP">
            <span>{formatTime(block.timestamp)}</span>
            <span className="text-[#52525b] ml-2">({timeAgo(block.timestamp)})</span>
          </Row>

          <Row label="SIZE / WEIGHT">
            {formatBytes(block.size)} / {block.weight.toLocaleString()} WU
          </Row>

          <Row label="TRANSACTION COUNT">
            {block.tx_count.toLocaleString()}
          </Row>

          <Row label="DIFFICULTY">
            {block.difficulty < 0.001
              ? block.difficulty.toExponential(4)
              : block.difficulty.toFixed(8)}
          </Row>

          <Row label="NONCE">
            {block.nonce.toLocaleString()}
          </Row>

          <Row label="MERKLE ROOT">
            <span className="font-mono text-[#a1a1aa] text-[11px] break-all">
              {block.merkle_root}
            </span>
          </Row>

          <Row label="BITS">
            <span className="font-mono">{bitsHex}</span>
          </Row>

          <Row label="VERSION">
            {block.version}
          </Row>

          {block.previousblockhash && (
            <Row label="PREV BLOCK">
              <span className="font-mono text-[#a1a1aa] text-[11px] truncate">
                {block.previousblockhash}
              </span>
            </Row>
          )}
        </div>

        {/* Transactions — client component handles load more */}
        <TxList blockHash={block.id} txCount={block.tx_count} />

      </div>
    </main>
  );
}
