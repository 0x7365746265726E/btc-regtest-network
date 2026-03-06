import type { Wallet } from '@/types/dashboard';

interface LeftSidebarProps {
  wallets: Wallet[];
  activeWallet?: string;
}

export function LeftSidebar({ wallets, activeWallet }: LeftSidebarProps) {
  return (
    <aside className="w-full border-b border-border-base lg:w-[240px] lg:min-w-[240px] lg:border-b-0 lg:border-r lg:border-border-base">
      <div className="flex items-center justify-between border-b border-border-base px-4 py-2">
        <span className="text-[11px] font-bold uppercase tracking-[0.4em] text-text-muted">
          // WALLETS
        </span>
        <span className="text-[11px] uppercase tracking-[0.3em] text-status-wallet">
          [{wallets.length}]
        </span>
      </div>
      <ul>
        {wallets.map((wallet) => {
          const isActive = wallet.name === activeWallet;
          return (
            <li
              key={wallet.name}
              className={[
                'flex h-10 cursor-pointer items-center justify-between border-b border-border-base px-4 text-[12px] uppercase tracking-[0.2em] transition',
                isActive
                  ? 'bg-surface-hover text-status-wallet'
                  : 'text-text-primary hover:bg-surface-hover hover:border-border-hover',
              ].join(' ')}
            >
              <span className="flex items-center gap-2">
                <span className={isActive ? 'text-status-wallet' : 'text-text-muted'}>
                  {isActive ? '>' : ' '}
                </span>
                <span className={isActive ? 'text-status-wallet' : 'text-text-primary'}>
                  {wallet.name}
                </span>
              </span>
              <span className="text-[11px] text-text-muted">{wallet.balance}</span>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
