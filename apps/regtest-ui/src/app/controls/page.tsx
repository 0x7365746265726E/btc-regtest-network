'use client';

import { useState, useEffect } from 'react';
import { AppHeader } from '@/components/shell/AppHeader';
import { api, regtest, satsToBtc } from '@/lib/api';

// ---------------------------------------------------------------------------
// Shared styles
// ---------------------------------------------------------------------------
const inputCls =
  'w-full bg-[#18181b] border border-border-base px-3 py-2 text-[12px] text-text-primary placeholder:text-[#52525b] focus:outline-none focus:border-border-hover uppercase font-mono';
const labelCls = 'text-[10px] uppercase text-[#a1a1aa] mb-1 block';
const btnCls =
  'w-full bg-[#18181b] border border-border-base px-4 py-2.5 text-[12px] uppercase text-text-primary hover:bg-[#1f1f23] hover:border-border-hover transition disabled:opacity-40 disabled:cursor-not-allowed';

function ResultLine({ result, error }: { result?: string; error?: string }) {
  if (result) return <p className="text-[11px] text-status-confirmed font-mono mt-2">{`> ${result}`}</p>;
  if (error) return <p className="text-[11px] text-status-error font-mono mt-2">{`> ERROR: ${error}`}</p>;
  return null;
}

// ---------------------------------------------------------------------------
// Sidebar — wired to real wallet data
// ---------------------------------------------------------------------------
function ControlsSidebar() {
  const [balance, setBalance] = useState<string | null>(null);
  const [utxoCount, setUtxoCount] = useState<number | null>(null);

  useEffect(() => {
    regtest.walletBalance()
      .then((data) => {
        const trusted = data.mine?.trusted ?? 0;
        const pending = data.mine?.untrusted_pending ?? 0;
        const immature = data.mine?.immature ?? 0;
        const total = trusted + pending + immature;
        setBalance(total.toFixed(8));
      })
      .catch(() => setBalance('--'));
  }, []);

  return (
    <aside className="w-[256px] min-w-[256px] flex flex-col border-r border-border-base bg-[#050505]">
      <div className="p-4 flex flex-col gap-3 border-b border-border-base">
        <span className="text-[12px] font-bold uppercase text-[#7f13ec]">WALLET_CONTEXT</span>
        <div className="flex flex-col gap-0.5">
          <span className="text-[10px] text-[#a1a1aa] uppercase">TOTAL BALANCE</span>
          <span className="text-[16px] font-bold text-text-primary">
            {balance ?? '...'}
          </span>
          <span className="text-[10px] text-text-muted uppercase">BTC</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-[10px] text-[#a1a1aa]">UTXO COUNT</span>
          <span className="text-[11px] text-text-primary">{utxoCount ?? '--'}</span>
        </div>
      </div>

      <div className="px-4 py-2 border-b border-border-base">
        <p className="text-[10px] font-bold uppercase text-text-muted mb-1">OPERATIONS</p>
        <div className="flex flex-col">
          {[
            ['SEND_COINS', '#'],
            ['GENERATE_ADDRESS', '#'],
            ['RESCAN_CHAIN', '#'],
          ].map(([label]) => (
            <div
              key={label}
              className="flex items-center gap-1 py-1.5 text-[11px] text-text-muted hover:text-text-primary cursor-pointer transition"
            >
              <span className="text-[#7f13ec]">{'>'}</span> {label}
            </div>
          ))}
        </div>
      </div>

      <div className="px-4 py-3 border-t border-border-base mt-auto">
        <p className="text-[10px] text-[#3f3f46] uppercase text-center">wallet_version: 0.21.1</p>
      </div>
    </aside>
  );
}

// ---------------------------------------------------------------------------
// Panel: AUTO-MINER — loads real state on mount
// ---------------------------------------------------------------------------
function AutoMinerPanel() {
  const [enabled, setEnabled] = useState(false);
  const [intervalMs, setIntervalMs] = useState(10000);
  const [blocksPerTick, setBlocksPerTick] = useState(1);
  const [mineAddress, setMineAddress] = useState('');
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [loaded, setLoaded] = useState(false);

  // Load current miner config from API on mount
  useEffect(() => {
    regtest.getMiner()
      .then((cfg) => {
        setEnabled(cfg.enabled);
        setIntervalMs(cfg.interval_ms);
        setBlocksPerTick(cfg.blocks_per_tick ?? 1);
        setMineAddress(cfg.mine_address ?? '');
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, []);

  async function handleToggle() {
    const next = !enabled;
    setEnabled(next);
    setResult('');
    setError('');
    try {
      const cfg = await regtest.setMiner({ enabled: next });
      setEnabled(cfg.enabled);
    } catch (e: unknown) {
      setEnabled(!next); // revert
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  async function handleApply() {
    setSaving(true);
    setResult('');
    setError('');
    try {
      await regtest.setMiner({
        interval_ms: intervalMs,
        blocks_per_tick: blocksPerTick,
        mine_address: mineAddress || null,
      });
      setResult('SETTINGS APPLIED');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-border-base">
        <span className="text-[12px] font-bold uppercase text-[#22c55e]">[AUTO-MINER]</span>
      </div>
      <div className="p-4 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-0.5">
            <span className="text-[11px] uppercase text-text-primary font-bold">MINER_STATE</span>
            <span className="text-[10px] text-text-muted">BACKGROUND BLOCK GENERATION</span>
          </div>
          <button
            onClick={handleToggle}
            disabled={!loaded}
            className={
              enabled
                ? 'border border-status-confirmed px-3 py-1 text-[11px] uppercase text-status-confirmed transition'
                : 'border border-border-base px-3 py-1 text-[11px] uppercase text-text-muted hover:border-border-hover transition disabled:opacity-40'
            }
          >
            {!loaded ? '...' : enabled ? 'ENABLED' : 'DISABLED'}
          </button>
        </div>

        <div className="border-t border-border-base" />

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>INTERVAL (MS)</label>
            <input
              type="number"
              className={inputCls}
              value={intervalMs}
              min={500}
              onChange={(e) => setIntervalMs(Number(e.target.value))}
            />
          </div>
          <div>
            <label className={labelCls}>BLOCKS PER TICK</label>
            <input
              type="number"
              className={inputCls}
              value={blocksPerTick}
              min={1}
              max={100}
              onChange={(e) => setBlocksPerTick(Number(e.target.value))}
            />
          </div>
        </div>

        <div>
          <label className={labelCls}>MINE TO ADDRESS (OPTIONAL)</label>
          <input
            type="text"
            className={inputCls}
            value={mineAddress}
            placeholder="LEAVE BLANK FOR DEFAULT"
            onChange={(e) => setMineAddress(e.target.value)}
          />
        </div>

        <button className={btnCls} onClick={handleApply} disabled={saving || !loaded}>
          {saving ? '...' : 'APPLY'}
        </button>

        <ResultLine result={result} error={error} />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Panel: MANUAL_MINE
// ---------------------------------------------------------------------------
function ManualMinePanel() {
  const [blocks, setBlocks] = useState(101);
  const [address, setAddress] = useState('');
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleMine() {
    if (blocks < 1) return;
    setLoading(true);
    setResult('');
    setError('');
    try {
      const res = await regtest.mine(blocks, address || undefined);
      const hash = res.block_hashes?.[0] ?? '';
      setResult(
        `SUCCESS: MINED ${res.block_hashes.length} BLOCK(S) AT HEIGHT ${res.height} (${hash.slice(0, 16)}...)`
      );
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-border-base">
        <span className="text-[12px] font-bold uppercase text-[#22c55e]">[MANUAL_MINE]</span>
      </div>
      <div className="p-4 flex flex-col gap-4">
        <div>
          <label className={labelCls}>BLOCKS TO MINE</label>
          <input
            type="number"
            className={inputCls}
            value={blocks}
            min={1}
            onChange={(e) => setBlocks(Number(e.target.value))}
          />
          <p className="text-[10px] text-[#52525b] mt-1">101 BLOCKS REQUIRED FOR MATURITY</p>
        </div>

        <div>
          <label className={labelCls}>ADDRESS OVERRIDE</label>
          <input
            type="text"
            className={inputCls}
            value={address}
            placeholder="bcrt1..."
            onChange={(e) => setAddress(e.target.value)}
          />
        </div>

        <button className={btnCls} onClick={handleMine} disabled={loading}>
          {loading ? '...' : 'MINE NOW'}
        </button>

        <ResultLine result={result} error={error} />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Panel: FAUCET
// ---------------------------------------------------------------------------
function FaucetPanel() {
  const [address, setAddress] = useState('');
  const [amount, setAmount] = useState(1.0);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSend() {
    if (!address.trim()) {
      setError('ADDRESS IS REQUIRED');
      return;
    }
    setLoading(true);
    setResult('');
    setError('');
    try {
      const res = await regtest.faucet(address.trim(), amount);
      setResult(`OK: TXID ${res.txid}`);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-border-base">
        <span className="text-[12px] font-bold uppercase text-[#22c55e]">[FAUCET]</span>
      </div>
      <div className="p-4 flex flex-col gap-4">
        <div>
          <label className={labelCls}>RECIPIENT ADDRESS</label>
          <input
            type="text"
            className={inputCls}
            value={address}
            placeholder="bcrt1..."
            onChange={(e) => setAddress(e.target.value)}
          />
        </div>

        <div>
          <label className={labelCls}>AMOUNT (BTC)</label>
          <input
            type="number"
            className={inputCls}
            value={amount}
            step={0.00000001}
            min={0.00000001}
            max={50}
            onChange={(e) => setAmount(Number(e.target.value))}
          />
        </div>

        <button className={btnCls} onClick={handleSend} disabled={loading || !address.trim()}>
          {loading ? '...' : 'SEND'}
        </button>

        <ResultLine result={result} error={error} />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Panel: BROADCAST_TX
// ---------------------------------------------------------------------------
function BroadcastTxPanel() {
  const [hex, setHex] = useState('');
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleBroadcast() {
    if (!hex.trim()) {
      setError('HEX IS REQUIRED');
      return;
    }
    setLoading(true);
    setResult('');
    setError('');
    try {
      const txid = await api.tx.broadcast(hex.trim());
      setResult(`OK: TXID ${txid}`);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-border-base">
        <span className="text-[12px] font-bold uppercase text-[#22c55e]">[BROADCAST_TX]</span>
      </div>
      <div className="p-4 flex flex-col gap-4">
        <div>
          <label className={labelCls}>RAW TX HEX</label>
          <textarea
            rows={6}
            className="w-full bg-[#18181b] border border-border-base px-3 py-2 text-[12px] text-text-primary placeholder:text-[#52525b] focus:outline-none focus:border-border-hover resize-none font-mono"
            value={hex}
            placeholder="0200000001..."
            onChange={(e) => setHex(e.target.value)}
          />
        </div>

        <button className={btnCls} onClick={handleBroadcast} disabled={loading || !hex.trim()}>
          {loading ? '...' : 'BROADCAST'}
        </button>

        <ResultLine result={result} error={error} />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
export default function ControlsPage() {
  return (
    <>
      <AppHeader activePage="MINING" />
      <main className="flex h-[calc(100vh-53px)] bg-[#050505] text-text-primary overflow-hidden">
        <ControlsSidebar />
        <div className="flex-1 flex flex-col overflow-y-auto">
          <div className="px-6 py-6 border-b border-border-base">
            <h1 className="text-[24px] font-bold uppercase text-[#7f13ec]">CHAIN: CONTROLS</h1>
          </div>

          <div className="grid grid-cols-2 flex-1">
            <div className="border-r border-b border-border-base">
              <AutoMinerPanel />
            </div>
            <div className="border-b border-border-base">
              <ManualMinePanel />
            </div>
            <div className="border-r border-border-base">
              <FaucetPanel />
            </div>
            <div>
              <BroadcastTxPanel />
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
