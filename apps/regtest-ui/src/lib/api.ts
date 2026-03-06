// =============================================================================
// API Client
//
// Base URL is controlled by NEXT_PUBLIC_API_URL env var.
// Set it in .env.local:
//   NEXT_PUBLIC_API_URL=http://localhost:3030     (regtest)
//   NEXT_PUBLIC_API_URL=https://mempool.space     (mainnet)
//   NEXT_PUBLIC_API_URL=https://mempool.space/testnet  (testnet)
//
// All /api/* routes are mempool.space-compatible.
// Regtest-only routes (/mine, /faucet, etc.) are in the `regtest` namespace.
// =============================================================================

import type {
  ApiBlock,
  ApiTransaction,
  ApiAddress,
  ApiUtxo,
  ApiMempool,
  ApiFeeEstimates,
  ApiChainInfo,
  ApiHealth,
  ApiMinerConfig,
  ApiMineResult,
  ApiFaucetResult,
  ApiWalletBalance,
} from "@/types/api";

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

const BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3030"
).replace(/\/$/, "");

// ---------------------------------------------------------------------------
// Internal fetch helper
// ---------------------------------------------------------------------------

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, { cache: "no-store" });
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(`GET ${path} → ${res.status}: ${text}`);
  }
  return res.json() as Promise<T>;
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(`POST ${path} → ${res.status}: ${text}`);
  }
  return res.json() as Promise<T>;
}

// POST with plain text body (used by /api/tx broadcast — mempool.space compat)
async function postText(path: string, body: string): Promise<string> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "text/plain" },
    body,
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(`POST ${path} → ${res.status}: ${text}`);
  }
  return res.text();
}

// ---------------------------------------------------------------------------
// mempool.space-compatible routes (/api/*)
// ---------------------------------------------------------------------------

export const api = {
  // Blocks
  blocks: {
    /** Last 10 blocks */
    list: () => get<ApiBlock[]>("/api/blocks"),
    /** Block summary at a given height */
    atHeight: (height: number) => get<ApiBlock>(`/api/blocks/${height}`),
    /** Block by hash */
    byHash: (hash: string) => get<ApiBlock>(`/api/block/${hash}`),
    /** All txids in a block */
    txids: (hash: string) => get<string[]>(`/api/block/${hash}/txids`),
    /** Paginated txs in a block */
    txs: (hash: string, startIndex = 0) =>
      get<ApiTransaction[]>(`/api/block/${hash}/txs?start_index=${startIndex}`),
  },

  // Transactions
  tx: {
    /** Get transaction by txid */
    get: (txid: string) => get<ApiTransaction>(`/api/tx/${txid}`),
    /** Broadcast raw transaction hex — returns txid */
    broadcast: (hex: string) => postText("/api/tx", hex),
  },

  // Addresses
  address: {
    /** Address chain_stats + mempool_stats */
    info: (address: string) => get<ApiAddress>(`/api/address/${address}`),
    /** Address transaction history */
    txs: (address: string) => get<ApiTransaction[]>(`/api/address/${address}/txs`),
    /** Address UTXOs */
    utxos: (address: string) => get<ApiUtxo[]>(`/api/address/${address}/utxo`),
  },

  // Mempool
  mempool: {
    /** Mempool summary (count, vsize, total_fee) */
    info: () => get<ApiMempool>("/api/mempool"),
    /** All txids currently in the mempool */
    txids: () => get<string[]>("/api/mempool/txids"),
    /** Last 10 mempool transactions */
    recent: () => get<ApiTransaction[]>("/api/mempool/recent"),
  },

  // Fee estimates
  /** Fee estimates by confirmation target (sat/vbyte) */
  feeEstimates: () => get<ApiFeeEstimates>("/api/fee-estimates"),
};

// ---------------------------------------------------------------------------
// Regtest-only routes (not available on mempool.space)
// Only use these when targeting the local regtest API.
// ---------------------------------------------------------------------------

export const regtest = {
  /** Health check */
  health: () => get<ApiHealth>("/health"),

  /** Chain info */
  chainInfo: () => get<ApiChainInfo>("/chain-info"),

  /** Wallet balance */
  walletBalance: () => get<ApiWalletBalance>("/wallet-balance"),

  /** Generate a new wallet address */
  newAddress: () =>
    get<{ address: string }>("/new-address"),

  /** Mine N blocks (default 1) */
  mine: (blocks = 1, address?: string) =>
    post<ApiMineResult>("/mine", { blocks, address }),

  /** Send BTC from the faucet */
  faucet: (address: string, amount = 1.0) =>
    post<ApiFaucetResult>("/faucet", { address, amount }),

  /** Get auto-miner config */
  getMiner: () => get<ApiMinerConfig>("/miner"),

  /** Update auto-miner config */
  setMiner: (config: Partial<ApiMinerConfig>) =>
    post<ApiMinerConfig>("/miner", config),

  /** Decode a raw transaction */
  decode: (hex: string) => post<ApiTransaction>("/decode", { hex }),
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Convert satoshis to BTC string (e.g. 100000000 → "1.00000000") */
export function satsToBtc(sats: number): string {
  return (sats / 1e8).toFixed(8);
}

/** Convert BTC to satoshis */
export function btcToSats(btc: number): number {
  return Math.round(btc * 1e8);
}

/** Format unix timestamp to readable string */
export function formatTime(unix: number): string {
  return new Date(unix * 1000).toISOString().replace("T", " ").slice(0, 19) + " UTC";
}

/** Relative time from unix timestamp (e.g. "2m ago", "1h ago") */
export function timeAgo(unix: number): string {
  const diff = Math.floor(Date.now() / 1000) - unix;
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

/** Truncate a hash for display (e.g. "0000...4a9f2") */
export function truncateHash(hash: string, lead = 6, tail = 5): string {
  if (hash.length <= lead + tail + 3) return hash;
  return `${hash.slice(0, lead)}...${hash.slice(-tail)}`;
}
