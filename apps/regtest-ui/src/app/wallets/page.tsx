'use client';

import { useState, useEffect } from 'react';
import { AppHeader } from '@/components/shell/AppHeader';

const BASE = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3030').replace(/\/$/, '');

interface Wallet {
  id: string;
  label: string;
  network: string;
  address: string;
  public_key: string;
  private_key_wif: string;
  created_at: number;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function truncatePub(key: string): string {
  if (key.length <= 12) return key;
  return `${key.slice(0, 6)}...${key.slice(-4)}`;
}

function ColorizedJson({ wallet }: { wallet: Wallet }) {
  const obj = {
    LABEL: wallet.label,
    NETWORK: wallet.network.toUpperCase(),
    ADDRESS: wallet.address,
    PUBLICKEY: wallet.public_key,
    PRIVATEKEYWIF: wallet.private_key_wif,
  };
  const lines = JSON.stringify(obj, null, 2).split('\n');
  return (
    <pre className="text-[11px] font-mono leading-5">
      {lines.map((line, i) => {
        const keyMatch = line.match(/^(\s*)"([^"]+)":/);
        const valMatch = line.match(/:\s*"([^"]+)"/);
        if (keyMatch && valMatch) {
          const indent = keyMatch[1];
          const key = keyMatch[2];
          const val = valMatch[1];
          return (
            <div key={i}>
              {indent}
              <span className="text-[#52525b]">"{key}"</span>
              <span className="text-[#71717a]">: </span>
              <span className="text-[#d4d4d8]">"{val}"</span>
              {i < lines.length - 2 ? <span className="text-[#71717a]">,</span> : null}
            </div>
          );
        }
        return <div key={i} className="text-[#52525b]">{line}</div>;
      })}
    </pre>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function WalletsPage() {
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Wallet | null>(null);
  const [labelInput, setLabelInput] = useState('');
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState('');
  const [showWif, setShowWif] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch(`${BASE}/api/wallets`, { cache: 'no-store' })
      .then(r => r.ok ? r.json() : [])
      .then((data: Wallet[]) => {
        setWallets(data);
        if (data.length > 0) setSelected(data[0]);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  async function handleGenerate() {
    if (!labelInput.trim()) { setGenError('LABEL REQUIRED'); return; }
    setGenerating(true);
    setGenError('');
    try {
      const res = await fetch(`${BASE}/api/wallets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label: labelInput.trim().toUpperCase() }),
      });
      if (!res.ok) {
        const t = await res.text();
        setGenError(t.toUpperCase());
        return;
      }
      const wallet: Wallet = await res.json();
      setWallets(prev => [...prev, wallet]);
      setSelected(wallet);
      setLabelInput('');
      setShowWif(false);
    } catch (e: unknown) {
      setGenError(e instanceof Error ? e.message.toUpperCase() : 'UNKNOWN ERROR');
    } finally {
      setGenerating(false);
    }
  }

  function copyAddress() {
    if (!selected) return;
    navigator.clipboard.writeText(selected.address).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  // reset show/hide when switching wallets
  function selectWallet(w: Wallet) {
    setSelected(w);
    setShowWif(false);
    setCopied(false);
  }

  return (
    <>
      <AppHeader activePage="WALLET" />
      <main className="flex h-[calc(100vh-53px)] bg-[#050505] text-text-primary overflow-hidden">

        {/* ── Left sidebar ── */}
        <aside className="w-[256px] min-w-[256px] flex flex-col border-r border-[#27272a] bg-[#050505]">
          {/* header */}
          <div className="h-[37px] px-4 flex items-center border-b border-[#27272a]">
            <span className="text-[12px] font-bold uppercase tracking-[0.2em] text-[#a855f7]">WALLET_STORE</span>
          </div>
          {/* wallet list */}
          <div className="flex-1 overflow-y-auto">
            {loading && (
              <div className="px-4 py-6 text-[11px] text-[#52525b]">LOADING...</div>
            )}
            {!loading && wallets.length === 0 && (
              <div className="px-4 py-6 text-[11px] text-[#52525b]">NO WALLETS YET</div>
            )}
            {wallets.map((w, idx) => (
              <div
                key={w.id}
                onClick={() => selectWallet(w)}
                className={[
                  'px-4 py-3 border-b border-[#27272a] cursor-pointer transition hover:bg-[#0d0d0d]',
                  selected?.id === w.id ? 'border-l-2 border-l-[#a855f7] bg-[#0d0d0d]' : '',
                ].join(' ')}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-bold text-[#a855f7] uppercase">{w.label}</span>
                  {idx === 0 && (
                    <span className="text-[10px] text-[#71717a] uppercase">ACTIVE</span>
                  )}
                </div>
                <p className="text-[10px] text-[#52525b] font-mono mt-0.5">
                  PUB: {truncatePub(w.public_key)}
                </p>
              </div>
            ))}
          </div>
        </aside>

        {/* ── Main content ── */}
        <div className="flex-1 flex flex-col overflow-y-auto">

          {/* [GENERATOR_PANEL] */}
          <div>
            <div className="h-[37px] px-4 flex items-center border-b border-[#27272a]">
              <span className="text-[11px] text-[#71717a] uppercase tracking-[0.2em]">[GENERATOR_PANEL]</span>
            </div>
            <div className="px-4 py-4 border-b border-[#27272a] flex items-start gap-4">
              <div className="flex flex-col gap-1 flex-1">
                <span className="text-[10px] text-[#71717a] uppercase">WALLET_LABEL</span>
                <div className="flex items-center border border-[#27272a] bg-[#18181b] h-[34px] px-3 gap-1">
                  <span className="text-[12px] text-[#52525b] font-mono select-none">&gt;</span>
                  <input
                    type="text"
                    value={labelInput}
                    onChange={e => { setLabelInput(e.target.value.toUpperCase()); setGenError(''); }}
                    onKeyDown={e => e.key === 'Enter' && handleGenerate()}
                    placeholder="WALLET-3"
                    className="flex-1 bg-transparent text-[12px] text-[#fafafa] font-mono uppercase placeholder:text-[#3f3f46] focus:outline-none"
                  />
                </div>
                {genError && (
                  <span className="text-[10px] text-[#ef4444] font-mono">&gt; {genError}</span>
                )}
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-transparent select-none uppercase">_</span>
                <button
                  onClick={handleGenerate}
                  disabled={generating}
                  className="h-[34px] px-4 bg-[#a855f7] text-[12px] font-bold text-[#fafafa] uppercase hover:bg-[#9333ea] transition disabled:opacity-40 whitespace-nowrap"
                >
                  {generating ? '...' : 'GENERATE_NEW_WALLET'}
                </button>
              </div>
            </div>
          </div>

          {/* [WALLET_DETAILS] */}
          <div>
            <div className="h-[37px] px-4 flex items-center border-b border-[#27272a]">
              <span className="text-[11px] text-[#71717a] uppercase tracking-[0.2em]">[WALLET_DETAILS]</span>
            </div>
            {!selected ? (
              <div className="px-4 py-6 text-[12px] text-[#52525b] font-mono border-b border-[#27272a]">
                &gt; SELECT A WALLET
              </div>
            ) : (
              <div className="border-b border-[#27272a]">
                {/* LABEL */}
                <div className="flex min-h-[40px] border-b border-[#27272a]">
                  <div className="w-[140px] min-w-[140px] flex items-center px-3 bg-[#18181b] border-r border-[#27272a]">
                    <span className="text-[10px] text-[#71717a] uppercase">LABEL</span>
                  </div>
                  <div className="flex-1 flex items-center px-3">
                    <span className="text-[12px] font-bold text-[#a855f7] uppercase">{selected.label}</span>
                  </div>
                </div>
                {/* NETWORK */}
                <div className="flex min-h-[40px] border-b border-[#27272a]">
                  <div className="w-[140px] min-w-[140px] flex items-center px-3 bg-[#18181b] border-r border-[#27272a]">
                    <span className="text-[10px] text-[#71717a] uppercase">NETWORK</span>
                  </div>
                  <div className="flex-1 flex items-center px-3">
                    <span className="text-[12px] text-[#fafafa] uppercase">{selected.network.toUpperCase()}</span>
                  </div>
                </div>
                {/* PUBLIC_KEY */}
                <div className="flex min-h-[40px] border-b border-[#27272a]">
                  <div className="w-[140px] min-w-[140px] flex items-center px-3 bg-[#18181b] border-r border-[#27272a]">
                    <span className="text-[10px] text-[#71717a] uppercase">PUBLIC_KEY</span>
                  </div>
                  <div className="flex-1 flex items-center px-3">
                    <span className="text-[11px] text-[#d4d4d8] font-mono break-all">{selected.public_key}</span>
                  </div>
                </div>
                {/* ADDRESS */}
                <div className="flex min-h-[40px] border-b border-[#27272a]">
                  <div className="w-[140px] min-w-[140px] flex items-center px-3 bg-[#18181b] border-r border-[#27272a]">
                    <span className="text-[10px] text-[#71717a] uppercase">ADDRESS</span>
                  </div>
                  <div className="flex-1 flex items-center justify-between px-3 gap-3">
                    <span className="text-[11px] text-[#d4d4d8] font-mono break-all">{selected.address}</span>
                    <button
                      onClick={copyAddress}
                      className="flex-shrink-0 text-[10px] text-[#52525b] hover:text-[#fafafa] uppercase transition font-mono"
                    >
                      [{copied ? 'COPIED' : 'COPY'}]
                    </button>
                  </div>
                </div>
                {/* PRIVATE_KEY_WIF */}
                <div className="flex min-h-[40px]">
                  <div className="w-[140px] min-w-[140px] flex items-center px-3 bg-[#18181b] border-r border-[#27272a]">
                    <span className="text-[10px] text-[#71717a] uppercase">PRIVATE_KEY_WIF</span>
                  </div>
                  <div className="flex-1 flex items-center justify-between px-3 gap-3">
                    {showWif ? (
                      <span className="text-[11px] text-[#d4d4d8] font-mono break-all">{selected.private_key_wif}</span>
                    ) : (
                      <div className="flex-1 h-[18px] bg-[#7f1d1d] blur-sm opacity-80 rounded-none" />
                    )}
                    <button
                      onClick={() => setShowWif(v => !v)}
                      className="flex-shrink-0 text-[10px] text-[#52525b] hover:text-[#fafafa] uppercase transition font-mono"
                    >
                      [{showWif ? 'HIDE' : 'SHOW'}]
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* [RAW_JSON] */}
          <div>
            <div className="h-[37px] px-4 flex items-center border-b border-[#27272a]">
              <span className="text-[11px] text-[#71717a] uppercase tracking-[0.2em]">[RAW_JSON] *</span>
            </div>
            <div className="p-4 bg-[#0a0a0a]">
              {selected ? (
                <ColorizedJson wallet={selected} />
              ) : (
                <span className="text-[11px] text-[#52525b] font-mono">&gt; NO WALLET SELECTED</span>
              )}
            </div>
          </div>

        </div>
      </main>
    </>
  );
}
