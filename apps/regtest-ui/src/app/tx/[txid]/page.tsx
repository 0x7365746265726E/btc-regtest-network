import { notFound } from 'next/navigation';
import BlockSidebar from '@/components/shell/BlockSidebar';
import type { ApiTransaction } from '@/types/api';

const BASE = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3030').replace(/\/$/, '');

async function fetchTx(txid: string): Promise<ApiTransaction | null> {
  try {
    const res = await fetch(`${BASE}/api/tx/${txid}`, { cache: 'no-store' });
    if (!res.ok) return null;
    return res.json() as Promise<ApiTransaction>;
  } catch {
    return null;
  }
}

function satsToBtc(sats: number): string {
  return (sats / 1e8).toFixed(8) + ' BTC';
}

function formatTime(unix: number): string {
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

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start min-h-10 border-b border-border-base">
      <div className="w-[200px] min-w-[200px] flex items-center self-stretch px-3 bg-[#18181b] border-r border-border-base text-[12px] uppercase text-text-muted">
        {label}
      </div>
      <div className="flex-1 flex items-center flex-wrap px-3 py-2 text-[12px] text-text-primary">
        {children}
      </div>
    </div>
  );
}

function SectionHeader({ label, count }: { label: string; count?: number }) {
  return (
    <div className="flex items-center justify-between px-6 py-3 border-b border-border-base bg-[#080808]">
      <div className="flex items-baseline gap-2">
        <span className="text-[14px] font-bold text-[#7f13ec]">&gt;</span>
        <span className="text-[14px] font-bold uppercase tracking-[0.1em] text-text-primary">{label}</span>
      </div>
      {count !== undefined && (
        <span className="text-[10px] text-text-muted">{count} TOTAL</span>
      )}
    </div>
  );
}

export default async function TxDetailPage({
  params,
}: {
  params: Promise<{ txid: string }>;
}) {
  const { txid } = await params;
  const tx = await fetchTx(txid);
  if (!tx) notFound();

  const isCoinbase = tx.vin?.[0]?.is_coinbase ?? false;
  const totalOut = tx.vout?.reduce((s, v) => s + v.value, 0) ?? 0;
  const confirmed = tx.status?.confirmed ?? false;

  return (
    <main className="bg-base text-text-primary flex">
      <BlockSidebar />
      <div className="flex-1 flex flex-col min-h-screen">

        {/* Header */}
        <div className="px-6 py-6 flex flex-col gap-2 border-b border-border-base bg-[#080808]">
          <div className="flex items-baseline gap-3 flex-wrap">
            <span className="text-[30px] font-bold tracking-[-0.025em] leading-[36px] text-text-primary">
              TX_DETAIL
            </span>
            {isCoinbase && (
              <span className="inline-block px-2 py-0.5 bg-[#14532d] text-[#10b981] text-[11px] uppercase">
                COINBASE
              </span>
            )}
            <span
              className={`text-[12px] font-normal uppercase tracking-[0.1em] leading-[16px] ${
                confirmed ? 'text-status-confirmed' : 'text-[#d97706]'
              }`}
            >
              [{confirmed ? 'CONFIRMED' : 'PENDING'}]
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[12px] text-text-muted">TXID:</span>
            <span className="text-[12px] text-[#d4d4d8] font-mono break-all">{txid}</span>
          </div>
        </div>

        {/* Detail Table */}
        <div>
          <Row label="STATUS">
            <span className={confirmed ? 'text-status-confirmed' : 'text-[#d97706]'}>
              {confirmed ? 'CONFIRMED' : 'UNCONFIRMED'}
            </span>
          </Row>

          {tx.status?.block_height !== null && tx.status?.block_height !== undefined && (
            <Row label="BLOCK HEIGHT">
              <a
                href={`/block/${tx.status.block_height}`}
                className="text-[#7f13ec] hover:underline"
              >
                #{tx.status.block_height.toLocaleString()}
              </a>
            </Row>
          )}

          {tx.status?.block_hash && (
            <Row label="BLOCK HASH">
              <span className="font-mono text-[#a1a1aa] text-[11px] break-all">
                {tx.status.block_hash}
              </span>
            </Row>
          )}

          {tx.status?.block_time && (
            <Row label="TIMESTAMP">
              <span>{formatTime(tx.status.block_time)}</span>
              <span className="text-[#52525b] ml-2">({timeAgo(tx.status.block_time)})</span>
            </Row>
          )}

          <Row label="FEE">
            {isCoinbase ? (
              <span className="text-[#52525b]">-- (COINBASE)</span>
            ) : (
              <span className="text-[#ffbf00]">{satsToBtc(tx.fee)}</span>
            )}
          </Row>

          <Row label="TOTAL OUTPUT">
            <span className="text-[#ffbf00]">{satsToBtc(totalOut)}</span>
          </Row>

          <Row label="SIZE / WEIGHT">
            {tx.size.toLocaleString()} B / {tx.weight.toLocaleString()} WU
          </Row>

          <Row label="VERSION">{tx.version}</Row>

          <Row label="LOCKTIME">{tx.locktime.toLocaleString()}</Row>
        </div>

        {/* Inputs */}
        <SectionHeader label="INPUTS" count={tx.vin?.length ?? 0} />
        <div>
          {tx.vin?.map((vin, i) => (
            <div
              key={i}
              className="flex flex-col gap-1 px-6 py-3 border-b border-[#18181b] hover:bg-surface-hover transition"
            >
              <div className="flex items-center gap-3">
                <span className="text-[10px] text-[#52525b] font-mono w-6 flex-shrink-0">
                  {String(i).padStart(2, '0')}
                </span>
                {vin.is_coinbase ? (
                  <span className="inline-block px-2 py-0.5 bg-[#14532d] text-[#10b981] text-[10px] uppercase">
                    COINBASE
                  </span>
                ) : (
                  <a
                    href={`/tx/${vin.txid}`}
                    className="text-[12px] text-[#d4d4d8] font-mono truncate hover:text-text-primary"
                  >
                    {vin.txid}
                    <span className="text-[#52525b] ml-1">:{vin.vout}</span>
                  </a>
                )}
                <span className="ml-auto text-[10px] text-[#52525b]">
                  SEQ: {vin.sequence.toLocaleString()}
                </span>
              </div>
              {vin.scriptsig_asm && (
                <div className="pl-9 text-[10px] text-[#52525b] font-mono break-all">
                  {vin.scriptsig_asm}
                </div>
              )}
              {vin.witness && vin.witness.length > 0 && (
                <div className="pl-9 text-[10px] text-[#52525b] font-mono break-all">
                  WITNESS: {vin.witness.join(' ')}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Outputs */}
        <SectionHeader label="OUTPUTS" count={tx.vout?.length ?? 0} />
        <div>
          {tx.vout?.map((vout, i) => (
            <div
              key={i}
              className="flex items-start gap-3 px-6 py-3 border-b border-[#18181b] hover:bg-surface-hover transition"
            >
              <span className="text-[10px] text-[#52525b] font-mono w-6 flex-shrink-0 pt-0.5">
                {String(i).padStart(2, '0')}
              </span>
              <div className="flex-1 flex flex-col gap-1 min-w-0">
                <span className="text-[12px] text-[#d4d4d8] font-mono break-all">
                  {vout.scriptpubkey_address || (
                    <span className="text-[#52525b]">-- NO ADDRESS --</span>
                  )}
                </span>
                <span className="text-[10px] text-[#52525b] uppercase">
                  {vout.scriptpubkey_type}
                </span>
                {vout.scriptpubkey_asm && (
                  <span className="text-[10px] text-[#3f3f46] font-mono break-all">
                    {vout.scriptpubkey_asm}
                  </span>
                )}
              </div>
              <span className="text-[12px] text-[#ffbf00] font-mono flex-shrink-0 pt-0.5">
                {satsToBtc(vout.value)}
              </span>
            </div>
          ))}
        </div>

      </div>
    </main>
  );
}
