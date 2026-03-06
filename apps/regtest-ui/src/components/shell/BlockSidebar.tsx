export default function BlockSidebar() {
  const mockTxs = [
    { txid: '...0wFF', direction: 'IN',  timeAgo: '2 mins ago',  amount: '0.05 BTC' },
    { txid: '...b2c1', direction: 'OUT', timeAgo: '14 mins ago', amount: '1.20 BTC' },
    { txid: '...f00d', direction: 'IN',  timeAgo: '45 mins ago', amount: '50.00 BTC' },
    { txid: '...e1b2', direction: 'IN',  timeAgo: '1 hr ago',    amount: '' },
  ];

  return (
    <aside className="w-[256px] min-w-[256px] h-screen flex flex-col bg-[#0a0a0a] border-r border-border-base">
      {/* WALLET_INFO */}
      <div className="p-4 flex flex-col gap-2 border-b border-border-base">
        <span className="text-[12px] font-bold uppercase text-[#7f13ec]">WALLET_INFO</span>
        <div className="flex items-center justify-between">
          <span className="text-[10px] leading-[15px] text-[#a1a1aa]">BALANCE</span>
          <span className="text-[10px] text-text-primary">18.42 BTC</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[10px] leading-[15px] text-[#a1a1aa]">UNCONFIRMED</span>
          <span className="text-[10px] text-text-muted">0.05 BTC</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[10px] leading-[15px] text-[#a1a1aa]">UTXOs</span>
          <span className="text-[10px] text-text-primary">14</span>
        </div>
      </div>

      {/* LATEST_TRANSACTIONS header */}
      <div className="px-4 py-3 bg-[#18181b]">
        <span className="text-[10px] font-bold uppercase text-text-muted">LATEST_TRANSACTIONS</span>
      </div>

      {/* TX rows */}
      <div className="flex-1 overflow-auto">
        {mockTxs.map((tx, i) => (
          <div key={i} className="px-3 py-3 flex flex-col gap-1 border-b border-[#18181b]">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-text-muted">TXID: {tx.txid}</span>
              <span className={`text-[10px] ${tx.direction === 'IN' ? 'text-status-confirmed' : 'text-status-error'}`}>
                {tx.direction}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[#d4d4d8]">{tx.timeAgo}</span>
              <span className="text-[10px] font-bold text-text-primary">{tx.amount}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="px-3 py-3 border-t border-border-base">
        <span className="text-[10px] text-[#52525b]">node_version: 24.0.1</span>
      </div>
    </aside>
  );
}
