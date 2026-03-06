const TYPOGRAPHY_CARDS = [
  {
    label: "TITLE_LG",
    metric: "20px / 28px — Bold",
    sample: "Matrix Node",
    sampleClass: "text-[20px] leading-7 font-bold uppercase tracking-tight",
  },
  {
    label: "TITLE_MD",
    metric: "16px / 24px — SemiBold",
    sample: "Block Header",
    sampleClass: "text-[16px] leading-6 font-semibold uppercase tracking-[0.1em]",
  },
  {
    label: "DATA_MD",
    metric: "14px / 20px — Regular",
    sample: "000000000000000000055c...",
    sampleClass: "text-[14px] leading-5 font-normal",
  },
  {
    label: "LABEL_SM",
    metric: "11px / 16px — Medium",
    sample: "TIMESTAMP_UTC",
    sampleClass: "text-[11px] leading-4 font-medium uppercase tracking-[0.3em] text-text-muted",
  },
];

const COLOR_PALETTE = [
  {
    label: "EMERALD_CONFIRMED",
    colorClass: "bg-status-confirmed border-status-confirmed/40",
    hex: "#10B981",
    shadow: "shadow-[0_0_15px_rgba(16,185,129,0.35)]",
    usage: "Used for confirmed blocks and healthy status states.",
  },
  {
    label: "AMBER_PENDING",
    colorClass: "bg-status-pending border-status-pending/40",
    hex: "#F59E0B",
    shadow: "shadow-[0_0_15px_rgba(245,158,11,0.35)]",
    usage: "Highlights mempool transactions and pending warnings.",
  },
  {
    label: "SKY_LINK",
    colorClass: "bg-status-link border-status-link/40",
    hex: "#38BDF8",
    shadow: "shadow-[0_0_15px_rgba(56,189,248,0.35)]",
    usage: "Applied to interactive hashes and transaction IDs.",
  },
  {
    label: "VIOLET_WALLET",
    colorClass: "bg-status-wallet border-status-wallet/40",
    hex: "#A855F7",
    shadow: "shadow-[0_0_15px_rgba(168,85,247,0.35)]",
    usage: "Used for wallet names, owners, and contextual info.",
  },
  {
    label: "SURFACE_DARK",
    colorClass: "bg-surface-base border-border-base",
    hex: "#09090B",
    shadow: "shadow-[0_0_15px_rgba(15,15,15,0.35)]",
    usage: "Panels, cards, and neutral backgrounds.",
  },
];

const BADGE_VARIANTS = [
  {
    label: "CONFIRMED",
    className: "bg-status-confirmed/10 border border-status-confirmed/40 text-status-confirmed",
  },
  {
    label: "UNCONFIRMED",
    className: "bg-status-pending/10 border border-status-pending/40 text-status-pending",
  },
  {
    label: "COINBASE",
    className: "bg-status-link/10 border border-status-link/40 text-status-link",
  },
  {
    label: "WALLET",
    className: "bg-status-wallet/10 border border-status-wallet/40 text-status-wallet",
  },
];

export default function Home() {
  return (
    <main className="w-full bg-base text-text-primary">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-12 px-4 py-8 sm:px-4 sm:py-10 lg:px-6">
        <section className="border-l-2 border-status-link pl-4 sm:pl-6">
          <p className="text-[11px] uppercase tracking-[0.5em] text-text-muted">SPEC SHEET</p>
          <h1 className="mt-2 text-[32px] font-bold uppercase tracking-[-0.02em] text-text-primary">
            Component_Spec_Sheet_v1.0
          </h1>
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[11px] tracking-[0.3em] text-text-muted">
            <span>STYLE: REGTEST-INFRA</span>
            <span>{"//"}</span>
            <span>THEME: DARK</span>
            <span>{"//"}</span>
            <span>FONT: JETBRAINS_MONO</span>
            <span>{"//"}</span>
            <span>UPDATED: 2026-03-02</span>
          </div>
        </section>

        <section>
          <header className="mb-6 flex items-center gap-4 border-b border-border-base pb-2">
            <span className="text-[12px] font-bold text-status-wallet">01</span>
            <h2 className="text-[16px] font-bold uppercase tracking-[0.4em] text-text-primary">
              Typography
            </h2>
            <div className="flex-1 border-t border-dashed border-border-base" />
          </header>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TYPOGRAPHY_CARDS.map((card) => (
              <article
                key={card.label}
                className="relative flex h-full flex-col border border-border-base bg-surface-base p-6 transition-colors hover:border-border-hover"
              >
                <div className="absolute right-4 top-4 text-[10px] text-text-muted">{card.metric}</div>
                <div className={`${card.sampleClass} text-text-primary`}>{card.sample}</div>
                <div className="mt-auto border-t border-border-base/60 pt-4 text-[11px] tracking-[0.3em] text-text-muted">
                  CLASS: <span className="text-status-link">{card.label}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section>
          <header className="mb-6 flex items-center gap-4 border-b border-border-base pb-2">
            <span className="text-[12px] font-bold text-status-wallet">02</span>
            <h2 className="text-[16px] font-bold uppercase tracking-[0.4em] text-text-primary">
              Color_Palette
            </h2>
            <div className="flex-1 border-t border-dashed border-border-base" />
          </header>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-5">
            {COLOR_PALETTE.map((color) => (
              <article key={color.label} className="flex flex-col gap-2">
                <div className={`h-24 w-full border ${color.colorClass} ${color.shadow}`} />
                <div className="flex items-end justify-between border-b border-border-base pb-1 text-[11px] text-text-primary">
                  <span className="font-bold uppercase tracking-[0.3em]">{color.label}</span>
                  <span className="text-[10px] text-text-muted">{color.hex}</span>
                </div>
                <p className="text-[10px] text-text-muted">{color.usage}</p>
              </article>
            ))}
          </div>
        </section>

        <section>
          <header className="mb-6 flex items-center gap-4 border-b border-border-base pb-2">
            <span className="text-[12px] font-bold text-status-wallet">03</span>
            <h2 className="text-[16px] font-bold uppercase tracking-[0.4em] text-text-primary">
              Atoms
            </h2>
            <div className="flex-1 border-t border-dashed border-border-base" />
          </header>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <article className="flex flex-col gap-4 border border-border-base bg-surface-base p-6">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.3em] text-text-muted">
                <span>Badge Variants</span>
                <span>[LABEL]</span>
              </div>
              <div className="flex flex-wrap gap-3">
                {BADGE_VARIANTS.map((badge) => (
                  <span
                    key={badge.label}
                    className={`inline-flex items-center px-2 py-1 text-[10px] font-bold uppercase tracking-[0.3em] ${badge.className}`}
                  >
                    {badge.label}
                  </span>
                ))}
              </div>
              <code className="mt-2 block bg-base px-3 py-2 text-[10px] text-text-muted">
                {"bg-{color}/10 border-{color}/40 text-{color}"}
              </code>
            </article>

            <article className="flex flex-col gap-4 border border-border-base bg-surface-base p-6">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.3em] text-text-muted">
                <span>Terminal_Input</span>
                <span>[&gt;_]</span>
              </div>
              <div className="flex items-center gap-2 border border-border-base bg-base px-3 py-2">
                <span className="text-status-link">&gt;</span>
                <input
                  disabled
                  value="search block_height: 850123"
                  className="w-full bg-transparent text-[13px] text-text-primary placeholder:text-text-muted focus:outline-none"
                  aria-label="terminal sample"
                />
                <span className="inline-block h-4 w-1.5 animate-pulse bg-status-link" />
              </div>
              <code className="mt-2 block bg-base px-3 py-2 text-[10px] text-text-muted">
                {"border border-border-base font-mono"}
              </code>
            </article>

            <article className="flex flex-col gap-4 border border-border-base bg-surface-base p-6">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.3em] text-text-muted">
                <span>Status_Dot</span>
                <span>[SYNC]</span>
              </div>
              <div className="flex flex-col gap-4 py-2 text-[11px] text-text-muted">
                <div className="flex items-center gap-3">
                  <span className="relative flex h-3 w-3">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-status-confirmed opacity-60" />
                    <span className="relative inline-flex h-3 w-3 rounded-full bg-status-confirmed" />
                  </span>
                  <span>Live</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-3 w-3 rounded-full bg-text-muted" />
                  <span>Offline</span>
                </div>
              </div>
              <code className="mt-2 block bg-base px-3 py-2 text-[10px] text-text-muted">
                {"rounded-full bg-{color} animate-ping"}
              </code>
            </article>
          </div>
        </section>

        <section>
          <header className="mb-6 flex items-center gap-4 border-b border-border-base pb-2">
            <span className="text-[12px] font-bold text-status-wallet">04</span>
            <h2 className="text-[16px] font-bold uppercase tracking-[0.4em] text-text-primary">
              Molecules
            </h2>
            <div className="flex-1 border-t border-dashed border-border-base" />
          </header>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <article className="relative flex flex-col gap-4 border border-border-base bg-surface-base p-6">
              <div className="absolute left-0 top-0 h-full w-1 bg-status-link" />
              <h3 className="pl-4 text-[11px] uppercase tracking-[0.3em] text-text-muted">
                Stat_Card
              </h3>
              <div className="ml-4 border border-border-base bg-base p-4">
                <p className="text-[11px] uppercase tracking-[0.3em] text-text-muted">Hashrate (24h)</p>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-[24px] font-bold text-text-primary">345.2</span>
                  <span className="text-[12px] text-status-link">EH/s</span>
                </div>
                <div className="my-3 h-px w-full bg-border-base" />
                <div className="flex items-center gap-1 text-[10px] text-status-confirmed">
                  <span>[+]</span>
                  <span>+2.4% from yesterday</span>
                </div>
              </div>
            </article>

            <article className="flex flex-col gap-4 border border-border-base bg-surface-base p-6 lg:col-span-2">
              <h3 className="text-[11px] uppercase tracking-[0.3em] text-text-muted">Block_Row</h3>
              <div className="border border-border-base bg-base">
                <div className="flex flex-wrap items-center border-b border-border-base">
                  <div className="w-full border-b border-border-base px-4 py-3 text-center text-status-link md:w-32 md:border-b-0 md:border-r">
                  <span className="text-[14px] font-bold text-status-link">850,124</span>
                  </div>
                  <div className="flex-1 px-4 py-3 text-[12px] text-status-link">
                    000000000000000000034a2c1d...
                  </div>
                  <div className="w-1/2 border-border-base px-4 py-3 text-[12px] text-status-pending md:w-auto md:border-l">
                    2,401 TXs
                  </div>
                  <div className="w-1/2 bg-surface-base/40 px-4 py-3 text-right text-[12px] text-text-muted md:w-32">
                    10 mins ago
                  </div>
                </div>
              </div>
              <div className="flex justify-between text-[10px] text-text-muted">
                <span>flex-row</span>
                <span>border-border-base</span>
                <span>hover:border-border-hover</span>
              </div>
            </article>

            <article className="border border-border-base bg-surface-base p-6 lg:col-span-3">
              <h3 className="text-[11px] uppercase tracking-[0.3em] text-text-muted">Detail_Table_Row</h3>
              <div className="mt-4 border border-border-base bg-base">
                <div className="grid border-b border-border-base sm:grid-cols-[160px_1fr]">
                  <div className="border-b border-border-base px-4 py-3 text-[11px] uppercase tracking-[0.3em] text-text-muted sm:border-b-0 sm:border-r">
                    Merkle Root
                  </div>
                  <div className="px-4 py-3 text-[12px] text-status-link">
                    7d5a9b3c4e2f1a8d0b6c9e5f2a4d7b1c3e6f9a2d5b8c1e4f7a0d3b6c9e2f5a8
                  </div>
                </div>
                <div className="grid sm:grid-cols-[160px_1fr]">
                  <div className="border-b border-border-base px-4 py-3 text-[11px] uppercase tracking-[0.3em] text-text-muted sm:border-b-0 sm:border-r">
                    Weight
                  </div>
                  <div className="px-4 py-3 text-[12px] text-status-link">3,992,110 WU</div>
                </div>
              </div>
            </article>
          </div>
        </section>

        <section className="pb-16">
          <header className="mb-6 flex items-center gap-4 border-b border-border-base pb-2">
            <span className="text-[12px] font-bold text-status-wallet">05</span>
            <h2 className="text-[16px] font-bold uppercase tracking-[0.4em] text-text-primary">
              Organisms
            </h2>
            <div className="flex-1 border-t border-dashed border-border-base" />
          </header>

          <article className="border border-border-base bg-surface-base p-6 lg:p-10">
            <div className="mb-6 inline-flex border border-status-link px-3 py-1 text-[10px] uppercase tracking-[0.4em] text-status-link">
              App_Header_Preview
            </div>

            <div className="border border-border-base bg-base">
              <header className="flex flex-col gap-4 border-b border-border-base bg-surface-base px-6 py-4 md:flex-row md:items-center md:justify-between">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-8 w-8 items-center justify-center border border-border-base text-[12px] text-status-link">
                    [#]
                  </span>
                  <div>
                    <p className="text-[12px] uppercase tracking-[0.4em] text-text-primary">
                      REGTEST_NET
                    </p>
                    <p className="text-[10px] text-status-confirmed">● SYNCED</p>
                  </div>
                </div>
                <div className="hidden flex-1 justify-center md:flex">
                  <div className="w-full max-w-xl border border-border-base">
                    <div className="flex items-center gap-2 px-3 py-2">
                      <span className="text-text-muted">[search]</span>
                      <input
                        className="w-full bg-transparent text-[12px] text-text-primary placeholder:text-text-muted focus:outline-none"
                        placeholder="Search block, transaction, hash..."
                      />
                      <span className="border border-border-base px-1 text-[10px] text-text-muted">/</span>
                    </div>
                  </div>
                </div>
                <button className="border border-border-base px-3 py-2 text-[11px] uppercase tracking-[0.3em] text-text-primary">
                  CONNECT_WALLET
                </button>
              </header>

              <div className="flex gap-6 border-b border-border-base bg-surface-base px-6 py-2 text-[11px] uppercase tracking-[0.3em] text-text-muted">
                <span className="border-b border-status-link text-text-primary">EXPLORER</span>
                <span>MEMPOOL</span>
                <span>NODES</span>
                <span>API</span>
              </div>

              <div className="flex h-32 items-center justify-center bg-[radial-gradient(circle,_rgba(24,24,27,0.25)_1px,_transparent_1px)] bg-[length:20px_20px] text-[11px] text-text-muted">
                {"// CONTENT_AREA_VIEWPORT"}
              </div>
            </div>
          </article>
        </section>
      </div>
    </main>
  );
}
