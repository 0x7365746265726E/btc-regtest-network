'use client';

import { useState, useEffect, useCallback } from 'react';
import type { ApiTransaction } from '@/types/api';

const BASE = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3030').replace(/\/$/, '');

function satsToBtc(sats: number): string {
  return (sats / 1e8).toFixed(8) + ' BTC';
}

interface TxListProps {
  blockHash: string;
  txCount: number;
}

export function TxList({ blockHash, txCount }: TxListProps) {
  const [txs, setTxs] = useState<ApiTransaction[]>([]);
  const [startIndex, setStartIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchTxs = useCallback(async (idx: number) => {
    try {
      const res = await fetch(
        `${BASE}/api/block/${blockHash}/txs?start_index=${idx}`,
        { cache: 'no-store' }
      );
      if (!res.ok) return [];
      return res.json() as Promise<ApiTransaction[]>;
    } catch {
      return [];
    }
  }, [blockHash]);

  useEffect(() => {
    setLoading(true);
    fetchTxs(0).then((data) => {
      setTxs(data);
      setStartIndex(data.length);
      setLoading(false);
    });
  }, [fetchTxs]);

  async function loadMore() {
    setLoadingMore(true);
    const more = await fetchTxs(startIndex);
    setTxs((prev) => [...prev, ...more]);
    setStartIndex((prev) => prev + more.length);
    setLoadingMore(false);
  }

  const hasMore = startIndex < txCount;

  return (
    <div className="flex-1">
      {/* Header */}
      <div className="flex items-end justify-between pb-2 px-6 border-b border-border-base">
        <div className="flex items-baseline gap-2">
          <span className="text-[14px] font-bold uppercase tracking-[0.1em] text-[#7f13ec]">&gt;</span>
          <span className="text-[14px] font-bold uppercase tracking-[0.1em] text-text-primary">TRANSACTIONS</span>
        </div>
        <span className="text-[10px] text-text-muted">
          Showing {txs.length} of {txCount.toLocaleString()}
        </span>
      </div>

      {/* Rows */}
      {loading ? (
        <div className="flex items-center h-[34px] px-6 text-[12px] text-[#52525b]">
          Loading transactions...
        </div>
      ) : txs.length === 0 ? (
        <div className="flex items-center h-[34px] px-6 text-[12px] text-[#52525b]">
          No transactions found
        </div>
      ) : (
        txs.map((tx, i) => {
          const isCoinbase = tx.vin?.[0]?.is_coinbase ?? false;
          const totalOut = tx.vout?.reduce((sum, v) => sum + v.value, 0) ?? 0;

          return (
            <div
              key={tx.txid}
              className="flex items-center py-2 px-6 border-b border-[#18181b] hover:bg-surface-hover transition"
            >
              <span className="w-12 pr-4 text-[10px] text-[#52525b] font-mono flex-shrink-0">
                {String(i).padStart(3, '0')}
              </span>
              <a
                href={`/tx/${tx.txid}`}
                className="flex-1 pr-4 text-[12px] text-[#d4d4d8] font-mono truncate hover:text-text-primary transition"
              >
                {tx.txid}
              </a>
              <span className="w-20 pr-4 flex-shrink-0">
                {isCoinbase ? (
                  <span className="inline-block px-2 py-0.5 bg-[#14532d] text-[#10b981] text-[10px] uppercase">
                    COINBASE
                  </span>
                ) : null}
              </span>
              <span className="w-36 text-right text-[12px] text-[#ffbf00] font-mono flex-shrink-0">
                {satsToBtc(totalOut)}
              </span>
            </div>
          );
        })
      )}

      {/* Load More */}
      {!loading && hasMore && (
        <div className="flex justify-center px-6 py-6">
          <button
            onClick={loadMore}
            disabled={loadingMore}
            className="border border-border-base px-4 py-2 text-[12px] uppercase text-text-muted hover:bg-surface-hover hover:border-border-hover transition disabled:opacity-40"
          >
            {loadingMore ? '...' : `Load More Transactions (${txCount - startIndex} remaining)`}
          </button>
        </div>
      )}
    </div>
  );
}
