const NAV_ITEMS = [
  { label: "DASHBOARD", href: "/dashboard" },
  { label: "WALLET", href: "/wallet" },
  { label: "TXS", href: "/txs" },
  { label: "MINING", href: "/controls" },
];

export function AppHeader({ activePage = "DASHBOARD" }: { activePage?: string }) {
  return (
    <header className="flex items-center justify-between h-[53px] px-4 border-b border-[#27272a] bg-[#050505]">
      {/* Left: brand + nav */}
      <div className="flex items-center gap-6">
        {/* Brand */}
        <div className="flex items-center gap-2">
          <span className="text-[18px] font-bold text-text-primary leading-[28px]">#</span>
          <span className="text-[14px] font-bold tracking-[-0.025em] uppercase text-text-primary leading-[20px]">REGTEST_EXPLORER</span>
        </div>
        {/* Nav */}
        <nav className="pl-2">
          <ul className="flex items-center gap-2">
            {NAV_ITEMS.map(({ label, href }) => {
              const isActive = activePage === label;
              return (
                <li key={label}>
                  <a
                    href={href}
                    className={`text-[12px] ${isActive ? "text-text-primary font-bold" : "text-text-muted"}`}
                  >
                    [{label}]
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
      {/* Right: search + status */}
      <div className="flex items-center gap-6">
        <div className="flex items-center w-[256px] border border-[#27272a]">
          <input
            className="flex-1 bg-[#18181b] px-4 py-1 text-[12px] uppercase text-text-primary placeholder:text-[#3f3f46] focus:outline-none h-[24px]"
            placeholder="SEARCH_ADDRESS_OR_TXID"
          />
          <span className="pr-2 text-[16px] text-[#a1a1aa] bg-[#18181b] h-[24px] flex items-center">{">"}</span>
        </div>
        <span className="text-[12px] text-[#52525b]">NET: REGTEST</span>
      </div>
    </header>
  );
}
