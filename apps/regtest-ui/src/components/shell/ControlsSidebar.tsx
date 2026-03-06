export function ControlsSidebar() {
  return (
    <aside className="w-[256px] min-w-[256px] flex flex-col border-r border-border-base bg-[#050505]">
      {/* WALLET_CONTEXT section */}
      <div className="p-4 flex flex-col gap-3 border-b border-border-base">
        <span className="text-[12px] font-bold uppercase text-[#7f13ec]">WALLET_CONTEXT</span>

        {/* TOTAL BALANCE */}
        <div className="flex flex-col gap-0.5">
          <span className="text-[10px] text-[#a1a1aa] uppercase">TOTAL BALANCE</span>
          <span className="text-[16px] font-bold text-text-primary">42.00000000</span>
          <span className="text-[10px] text-text-muted uppercase">BTC</span>
        </div>

        {/* UTXO COUNT */}
        <div className="flex justify-between items-center">
          <span className="text-[10px] text-[#a1a1aa]">UTXO COUNT</span>
          <span className="text-[11px] text-text-primary">12</span>
        </div>

        {/* ADDRESS COUNT */}
        <div className="flex justify-between items-center">
          <span className="text-[10px] text-[#a1a1aa]">ADDRESS COUNT</span>
          <span className="text-[11px] text-text-primary">4</span>
        </div>
      </div>

      {/* OPERATIONS section */}
      <div className="px-4 py-2 border-b border-border-base">
        <p className="text-[10px] font-bold uppercase text-text-muted mb-1">OPERATIONS</p>
        <div className="flex flex-col">
          <div className="flex items-center gap-1 py-1.5 text-[11px] text-text-muted hover:text-text-primary cursor-pointer transition">
            <span className="text-[#7f13ec]">{">"}</span> SEND_COINS
          </div>
          <div className="flex items-center gap-1 py-1.5 text-[11px] text-text-muted hover:text-text-primary cursor-pointer transition">
            <span className="text-[#7f13ec]">{">"}</span> GENERATE_ADDRESS
          </div>
          <div className="flex items-center gap-1 py-1.5 text-[11px] text-text-muted hover:text-text-primary cursor-pointer transition">
            <span className="text-[#7f13ec]">{">"}</span> RESCAN_CHAIN
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-border-base mt-auto">
        <p className="text-[10px] text-[#3f3f46] uppercase text-center">wallet_version: 0.21.1</p>
      </div>
    </aside>
  );
}
