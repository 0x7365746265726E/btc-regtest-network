const txRows = [
  { txid: "...8a9f", dir: "IN",  time: "00:02", amount: "0.05 BTC" },
  { txid: "...b2c1", dir: "OUT", time: "00:14", amount: "1.20 BTC" },
  { txid: "...f00d", dir: "IN",  time: "00:45", amount: "50.00 BTC" },
  { txid: "...a1b2", dir: "OUT", time: "01:00", amount: "0.0005 BTC" },
  { txid: "...c3d4", dir: "IN",  time: "03:00", amount: "0.15 BTC" },
];

export function DashboardSidebar() {
  return (
    <aside className="w-[256px] min-w-[256px] h-full bg-[#050505] border-r border-[#27272a] flex flex-col">
      {/* WALLET_INFO */}
      <div className="p-4 flex flex-col gap-3 border-b border-[#27272a]">
        <span className="text-[12px] font-bold uppercase text-[#7f13ec]">WALLET_INFO</span>
        <div className="flex items-center justify-between h-[17px]">
          <span className="text-[11px] text-[#a1a1aa]">BALANCE</span>
          <span className="text-[11px] text-text-primary">42.00000000</span>
        </div>
        <div className="flex items-center justify-between h-[17px]">
          <span className="text-[11px] text-[#a1a1aa]">UNCONFIRMED</span>
          <span className="text-[11px] text-[#71717a]">0.00000000</span>
        </div>
        <div className="flex items-center justify-between h-[17px]">
          <span className="text-[11px] text-[#a1a1aa]">UTXOs</span>
          <span className="text-[11px] text-text-primary">15</span>
        </div>
      </div>

      {/* LATEST_TRANSACTIONS header */}
      <div className="px-4 py-3 bg-[#18181b] border-b border-[#27272a]">
        <span className="text-[10px] font-bold uppercase text-[#71717a]">LATEST_TRANSACTIONS</span>
      </div>

      {/* TX rows */}
      {txRows.map((tx) => (
        <div key={tx.txid} className="px-3 py-3 flex flex-col gap-1 border-b border-[#18181b]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-[#71717a]">{tx.txid}</span>
            <span className={`text-[10px] ${tx.dir === "IN" ? "text-[#22c55e]" : "text-status-error"}`}>
              {tx.dir}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-[#71717a]">{tx.time}</span>
            <span className="text-[10px] text-[#d4d4d8]">{tx.amount}</span>
          </div>
        </div>
      ))}

      {/* Footer */}
      <div className="px-3 py-3 border-t border-[#27272a] mt-auto">
        <p className="text-[10px] text-[#3f3f46] uppercase text-center">bitcoind v24.0.1</p>
      </div>
    </aside>
  );
}
