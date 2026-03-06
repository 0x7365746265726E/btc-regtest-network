// =============================================================================
// API Types — raw shapes from the regtest API / mempool.space API
// These match the JSON responses exactly. Do not add UI-specific fields here.
// =============================================================================

// ---------------------------------------------------------------------------
// Block
// ---------------------------------------------------------------------------

export interface ApiBlock {
  id: string;               // block hash
  height: number;
  version: number;
  timestamp: number;        // unix seconds
  bits: number;
  nonce: number;
  difficulty: number;
  merkle_root: string;
  tx_count: number;
  size: number;             // bytes
  weight: number;           // weight units
  previousblockhash: string;
  mediantime: number;       // unix seconds
}

// ---------------------------------------------------------------------------
// Transaction
// ---------------------------------------------------------------------------

export interface ApiTxVin {
  txid: string;
  vout: number;
  scriptsig: string;
  scriptsig_asm: string;
  witness: string[];
  is_coinbase: boolean;
  sequence: number;
}

export interface ApiTxVout {
  scriptpubkey: string;
  scriptpubkey_asm: string;
  scriptpubkey_type: string;
  scriptpubkey_address: string;
  value: number;            // satoshis
}

export interface ApiTxStatus {
  confirmed: boolean;
  block_height: number | null;
  block_hash: string | null;
  block_time: number | null; // unix seconds
}

export interface ApiTransaction {
  txid: string;
  version: number;
  locktime: number;
  vin: ApiTxVin[];
  vout: ApiTxVout[];
  size: number;
  weight: number;
  fee: number;              // satoshis
  status: ApiTxStatus;
}

// ---------------------------------------------------------------------------
// Address
// ---------------------------------------------------------------------------

export interface ApiAddressStats {
  funded_txo_count: number;
  funded_txo_sum: number;   // satoshis
  spent_txo_count: number;
  spent_txo_sum: number;    // satoshis
  tx_count: number;
}

export interface ApiAddress {
  address: string;
  chain_stats: ApiAddressStats;
  mempool_stats: ApiAddressStats;
}

// ---------------------------------------------------------------------------
// UTXO
// ---------------------------------------------------------------------------

export interface ApiUtxo {
  txid: string;
  vout: number;
  status: ApiTxStatus;
  value: number;            // satoshis
}

// ---------------------------------------------------------------------------
// Mempool
// ---------------------------------------------------------------------------

export interface ApiMempool {
  count: number;
  vsize: number;
  total_fee: number;        // satoshis
  fee_histogram: [number, number][];
}

// ---------------------------------------------------------------------------
// Fee estimates
// ---------------------------------------------------------------------------

// Keys are confirmation targets (e.g. "1", "6", "144")
export type ApiFeeEstimates = Record<string, number>;

// ---------------------------------------------------------------------------
// Regtest-specific routes (not in mempool.space)
// ---------------------------------------------------------------------------

export interface ApiChainInfo {
  chain: string;
  blocks: number;
  best_block_hash: string;
  difficulty: number;
  mediantime: number;
}

export interface ApiHealth {
  status: "ok" | "error";
  message?: string;
}

export interface ApiMinerConfig {
  enabled: boolean;
  interval_ms: number;
  blocks_per_tick: number;
  mine_address: string | null;
}

export interface ApiMineResult {
  block_hashes: string[];
  height: number;
}

export interface ApiFaucetResult {
  txid: string;
  amount: number;
  address: string;
}

export interface ApiWalletBalance {
  mine: {
    trusted: number;
    untrusted_pending: number;
    immature: number;
  };
}

// ---------------------------------------------------------------------------
// Generic API error
// ---------------------------------------------------------------------------

export interface ApiError {
  status: number;
  message: string;
}
