// ============================================================
// Dashboard Types — edit here to propagate changes everywhere
// ============================================================

export interface StatItem {
  label: string;
  value: string;
  colorClass: string;
}

export interface Wallet {
  name: string;
  balance: string;
  address?: string;
}

export interface Block {
  height: number;
  hash: string;
  txCount: number;
  timestamp: string;
  size?: number;
}

export interface Transaction {
  id: string;
  type: string;
  amount: string;
  from?: string;
  to?: string;
  status: "confirmed" | "pending" | "error";
  timestamp: string;
}

export interface NetworkStatus {
  connected: boolean;
  blockHeight: number;
  peerCount: number;
  mempoolSize: number;
  hashrate?: string;
  difficulty?: string;
}

export interface MempoolEntry {
  txid: string;
  fee: string;
  size: number;
  status: "confirmed" | "pending" | "error";
}

export interface TrafficLogEntry {
  id: string;
  action: string;
  detail: string;
  colorClass: string;
  timestamp?: string;
}

// ---------------------------------------------------------------------------
// Block Detail
// ---------------------------------------------------------------------------

export interface BlockDetail {
  height: number;
  hash: string;
  confirmations: number;
  timestamp: string;
  txCount: number;
  size: number;         // bytes
  weight: number;       // WU
  version: number;
  merkleRoot: string;
  bits: string;
  nonce: number;
  difficulty: string;
  previousHash: string;
  nextHash?: string;
}

export interface BlockTransaction {
  txid: string;
  type: 'coinbase' | 'send' | 'receive';
  inputCount: number;
  outputCount: number;
  totalInput: string;
  totalOutput: string;
  fee: string;
  size: number;
  status: 'confirmed' | 'pending' | 'error';
}
