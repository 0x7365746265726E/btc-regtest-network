import type { NetworkStatus, MempoolEntry, Transaction } from '@/types/dashboard';
import { Panel } from '@/components/ui/Panel';
import { Badge } from '@/components/ui/Badge';

interface RightRailProps {
  networkStatus: NetworkStatus;
  mempoolEntries: MempoolEntry[];
  recentTxs: Transaction[];
}

function NetworkStatusPanel({ status }: { status: NetworkStatus }) {
  return (
    <Panel title="// NETWORK" rightLabel={status.connected ? '[ON]' : '[OFF]'}>
      <div className="divide-y divide-border-base">
        {[
          { label: 'STATUS',    value: status.connected ? 'CONNECTED' : 'OFFLINE', color: status.connected ? 'text-status-confirmed' : 'text-status-error' },
          { label: 'HEIGHT',    value: `#${status.blockHeight.toLocaleString()}`,  color: 'text-status-link'      },
          { label: 'PEERS',     value: `${status.peerCount} NODES`,               color: 'text-text-primary'     },
          { label: 'MEMPOOL',   value: `${status.mempoolSize.toLocaleString()} TX`, color: 'text-status-pending' },
          ...(status.hashrate  ? [{ label: 'HASHRATE',   value: status.hashrate,   color: 'text-text-primary' }] : []),
          ...(status.difficulty ? [{ label: 'DIFFICULTY', value: status.difficulty, color: 'text-text-primary' }] : []),
        ].map(({ label, value, color }) => (
          <div key={label} className="flex items-center justify-between px-4 py-2">
            <span className="text-[11px] uppercase tracking-[0.3em] text-text-muted">{label}</span>
            <span className={`text-[12px] font-bold uppercase tracking-[0.2em] ${color}`}>{value}</span>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function MempoolPanel({ entries }: { entries: MempoolEntry[] }) {
  return (
    <Panel title="// MEMPOOL" rightLabel={`[${entries.length}]`}>
      <div className="divide-y divide-border-base">
        {entries.map((entry, i) => (
          <div
            key={entry.txid}
            className={`flex items-center justify-between px-4 py-2 text-[11px] transition hover:bg-surface-hover ${i % 2 === 0 ? 'bg-base' : 'bg-surface-base'}`}
          >
            <span className="font-mono text-status-link">{entry.txid.slice(0, 8)}...</span>
            <div className="flex flex-col items-end gap-0.5">
              <span className="text-status-pending">{entry.fee}</span>
              <span className="text-text-muted">{entry.size}B</span>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function LatestTxPanel({ txs }: { txs: Transaction[] }) {
  return (
    <Panel title="// LATEST TX" rightLabel={`[${txs.length}]`}>
      <div className="divide-y divide-border-base">
        {txs.map((tx, i) => (
          <div
            key={tx.id}
            className={`px-4 py-2 text-[11px] transition hover:bg-surface-hover ${i % 2 === 0 ? 'bg-base' : 'bg-surface-base'}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-status-link">{tx.id.slice(0, 8)}...</span>
              <Badge variant={tx.status}>{tx.status}</Badge>
            </div>
            <div className="mt-1 flex items-center justify-between">
              <span className="uppercase tracking-[0.2em] text-text-muted">{tx.type}</span>
              <span className="font-bold text-text-primary">{tx.amount}</span>
            </div>
            <div className="mt-0.5 text-[10px] uppercase tracking-[0.2em] text-text-muted">{tx.timestamp}</div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

export function RightRail({ networkStatus, mempoolEntries, recentTxs }: RightRailProps) {
  return (
    <aside className="w-full space-y-0 border-t border-border-base lg:w-[280px] lg:min-w-[280px] lg:border-l lg:border-t-0 lg:border-border-base">
      <NetworkStatusPanel status={networkStatus} />
      <div className="border-t border-border-base">
        <MempoolPanel entries={mempoolEntries} />
      </div>
      <div className="border-t border-border-base">
        <LatestTxPanel txs={recentTxs} />
      </div>
    </aside>
  );
}
