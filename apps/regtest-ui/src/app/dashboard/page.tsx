'use client';

import { useState, useEffect, useRef } from 'react';
import { DashboardSidebar } from '@/components/shell/DashboardSidebar';
import type { ApiBlock, ApiMempool, ApiChainInfo } from '@/types/api';

const POLL_INTERVAL = 3000; // ms

// ---------------------------------------------------------------------------
// Formatters
// ---------------------------------------------------------------------------

function formatSize(bytes: number): string {
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(1)}M`;
  if (bytes >= 1_000) return `${(bytes / 1_000).toFixed(0)}K`;
  return `${bytes} B`;
}

function timeAgo(unix: number): string {
  const diff = Math.floor(Date.now() / 1000) - unix;
  if (diff < 5) return 'now';
  if (diff < 60) return `-${diff}s`;
  if (diff < 3600) return `-${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `-${Math.floor(diff / 3600)}h`;
  return `-${Math.floor(diff / 86400)}d`;
}

function truncateHash(hash: string): string {
  if (!hash) return '';
  return `${hash.slice(0, 4)}...${hash.slice(-5)}`;
}

function formatDifficulty(d: number): string {
  if (d === 0) return '--';
  if (d < 0.001) return d.toExponential(2);
  return d.toFixed(2);
}

// ---------------------------------------------------------------------------
// Fetchers
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Log line builder — generates synthetic traffic log from new blocks
// ---------------------------------------------------------------------------

function buildLogLines(blocks: ApiBlock[], prev: string[]): string[] {
  const newLines: string[] = [];
  for (const b of blocks.slice(0, 4)) {
    const ts = new Date(b.timestamp * 1000).toISOString().slice(11, 19);
    const hash = b.id.slice(-5);
    const line1 = `[${ts}] INFO New block: ...${hash} (h=${b.height})`;
    const line2 = `[${ts}] INFO UpdateTip: best=...${hash} h=${b.height}`;
    if (!prev.includes(line1)) newLines.unshift(line2, line1);
  }
  // prepend new lines, keep last 12
  return [...newLines, ...prev].slice(0, 12);
}

// ---------------------------------------------------------------------------
// Dashboard state shape
// ---------------------------------------------------------------------------

interface DashboardData {
  chain: ApiChainInfo;
  mempool: ApiMempool;
  blocks: ApiBlock[];
}

const DEFAULT: DashboardData = {
  chain: { chain: 'regtest', blocks: 0, best_block_hash: '', difficulty: 0, mediantime: 0 },
  mempool: { count: 0, vsize: 0, total_fee: 0, fee_histogram: [] },
  blocks: [],
};

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData>(DEFAULT);
  const [logLines, setLogLines] = useState<string[]>(['[--:--:--] INFO Connecting...']);
  const [online, setOnline] = useState(false);
  const logRef = useRef<string[]>([]);

  async function poll() {
    const [blocks, mempool, chain] = await Promise.all([
      fetchJSON<ApiBlock[]>('/api/blocks'),
      fetchJSON<ApiMempool>('/api/mempool'),
      fetchJSON<ApiChainInfo>('/chain-info'),
    ]);

    if (!chain) {
      setOnline(false);
      return;
    }

    setOnline(true);

    const newBlocks = blocks ?? [];
    const newLog = buildLogLines(newBlocks, logRef.current);
    logRef.current = newLog;

    setLogLines([...newLog]);
    setData({
      chain,
      mempool: mempool ?? DEFAULT.mempool,
      blocks: newBlocks,
    });
  }

  useEffect(() => {
    poll(); // immediate first fetch
    const id = setInterval(poll, POLL_INTERVAL);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { chain, mempool, blocks } = data;

  return (
    <main className="flex h-[calc(100vh-53px)] bg-[#050505] text-text-primary overflow-hidden">
      <DashboardSidebar />

      <div className="flex-1 flex flex-col">

        {/* Stats row */}
        <div className="flex h-[81px] border-b border-[#27272a]">
          <div className="flex-1 flex flex-col justify-center px-4 py-4 border-r border-[#27272a]">
            <p className="text-[10px] uppercase text-[#71717a] mb-1">BLOCK_HEIGHT</p>
            <span className="text-[20px] font-bold text-text-primary leading-[28px]">
              {chain.blocks.toLocaleString()}
            </span>
          </div>

          <div className="flex-1 flex flex-col justify-center px-4 py-4 border-r border-[#27272a]">
            <p className="text-[10px] uppercase text-[#71717a] mb-1">MEMPOOL</p>
            <div className="flex items-baseline gap-1">
              <span className="text-[20px] font-bold text-[#d97706] leading-[28px]">
                {mempool.count}
              </span>
              <span className="text-[12px] font-bold text-[#52525b] ml-1">TX</span>
            </div>
          </div>

          <div className="flex-1 flex flex-col justify-center px-4 py-4 border-r border-[#27272a]">
            <p className="text-[10px] uppercase text-[#71717a] mb-1">DIFFICULTY</p>
            <span className="text-[20px] font-bold text-text-primary leading-[28px]">
              {formatDifficulty(chain.difficulty)}
            </span>
          </div>

          <div className="flex-1 flex flex-col justify-center px-4 py-4">
            <p className="text-[10px] uppercase text-[#71717a] mb-1">CHAIN</p>
            <div className="flex items-center gap-2">
              <span className="text-[20px] font-bold text-text-primary leading-[28px] uppercase">
                {chain.chain}
              </span>
              <span
                className={`inline-block w-1.5 h-1.5 rounded-full ${online ? 'bg-[#22c55e]' : 'bg-status-error'}`}
              />
            </div>
          </div>
        </div>

        {/* Content row */}
        <div className="flex-1 flex overflow-hidden">

          {/* RECENT_BLOCKS */}
          <div className="w-[640px] min-w-[640px] flex flex-col border-r border-[#27272a]">
            <div className="flex items-center justify-between px-6 py-3 border-b border-[#27272a] bg-[#050505] h-[41px]">
              <span className="text-[12px] font-bold uppercase tracking-[0.05em] text-text-primary">
                RECENT_BLOCKS
              </span>
              <span className={`inline-block w-2 h-2 ${online ? 'bg-[#22c55e]' : 'bg-[#52525b]'}`} />
            </div>

            <div className="flex-1 overflow-y-auto">
              <div className="flex items-center h-[37px] border-b border-[#27272a] bg-[#050505] sticky top-0">
                <span className="w-[96px] px-6 py-2 text-[10px] text-[#52525b] uppercase">HEIGHT</span>
                <span className="w-[223px] px-6 py-2 text-[10px] text-[#52525b] uppercase">HASH</span>
                <span className="w-[128px] px-6 py-2 text-[10px] text-[#52525b] uppercase">TIME</span>
                <span className="w-[96px] px-6 py-2 text-[10px] text-[#52525b] uppercase">SIZE</span>
                <span className="w-[96px] px-6 py-2 text-[10px] text-[#52525b] uppercase">TX</span>
              </div>

              {blocks.length === 0 ? (
                <div className="flex items-center h-[34px] px-6 text-[12px] text-[#52525b]">
                  {online ? 'No blocks yet — mine some from /controls' : 'Connecting to API...'}
                </div>
              ) : (
                blocks.map((block) => (
                  <div
                    key={block.id}
                    className="flex items-center h-[34px] border-b border-[#18181b] hover:bg-[#0d0d0d] transition cursor-pointer"
                  >
                    <span className="w-[96px] px-6 text-[12px] text-[#7f13ec]">
                      {block.height.toLocaleString()}
                    </span>
                    <span className="w-[223px] px-6 text-[12px] text-[#71717a] font-mono truncate">
                      {truncateHash(block.id)}
                    </span>
                    <span className="w-[128px] px-6 text-[12px] text-[#71717a]">
                      {timeAgo(block.timestamp)}
                    </span>
                    <span className="w-[96px] px-6 text-[12px] text-[#a1a1aa]">
                      {formatSize(block.size)}
                    </span>
                    <span className="w-[96px] px-6 text-[12px] text-[#a1a1aa]">
                      {block.tx_count.toLocaleString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* NETWORK_TRAFFIC */}
          <div className="flex-1 flex flex-col">
            <div className="flex items-center px-4 py-3 border-b border-[#27272a] h-[41px]">
              <span className="text-[12px] font-bold uppercase tracking-[0.05em] text-text-primary">
                NETWORK_TRAFFIC
              </span>
            </div>

            <div className="flex-1 pt-[15px] px-4 flex flex-col gap-[7px] overflow-y-auto">
              {logLines.map((line, i) => (
                <div
                  key={i}
                  className="h-[17px] text-[10px] text-[#52525b] leading-[17px] whitespace-nowrap overflow-hidden font-mono"
                >
                  {line}
                </div>
              ))}

              <div className="border-t border-[#27272a] pt-[15px] flex flex-col gap-[7px]">
                <div className="h-[17px] text-[10px] font-bold uppercase tracking-[0.05em] text-text-primary">
                  ACTIVE_PEERS
                </div>
                <div className="h-[17px] text-[10px] text-[#52525b] font-mono">
                  -- NO PEERS (REGTEST) --
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </main>
  );
}
