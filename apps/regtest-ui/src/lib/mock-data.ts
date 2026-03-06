import type {
  StatItem,
  Wallet,
  Block,
  Transaction,
  NetworkStatus,
  MempoolEntry,
  TrafficLogEntry,
  BlockDetail,
  BlockTransaction,
} from '@/types/dashboard';

// ---------------------------------------------------------------------------
// Stats
// ---------------------------------------------------------------------------
export const MOCK_STATS: StatItem[] = [
  { label: 'HEIGHT',    value: '437,210',    colorClass: 'text-status-confirmed' },
  { label: 'MEMPOOL',   value: '1,248 TX',   colorClass: 'text-status-pending'   },
  { label: 'INTERVAL',  value: '3s',         colorClass: 'text-status-confirmed' },
  { label: 'NETWORK',   value: 'REGTEST',    colorClass: 'text-text-primary'     },
];

// ---------------------------------------------------------------------------
// Wallets
// ---------------------------------------------------------------------------
export const MOCK_WALLETS: Wallet[] = [
  { name: 'ALPHA_VAULT', balance: '18.42 BTC', address: 'bcrt1q9ht...4j2k' },
  { name: 'POLICY_SIM',  balance: '5.10 BTC',  address: 'bcrt1qxz7...81rw' },
  { name: 'QA_HOT',      balance: '1.01 BTC',  address: 'bcrt1q3f2...9m5n' },
  { name: 'COLDSTACK',   balance: '112.33 BTC', address: 'bcrt1qk8p...0d3v' },
];

// ---------------------------------------------------------------------------
// Blocks
// ---------------------------------------------------------------------------
export const MOCK_BLOCKS: Block[] = Array.from({ length: 10 }).map((_, i) => ({
  height:    437_210 - i,
  hash:      `000000000000000000${String(i).padStart(2, '0')}ac93f8a1f2c0d9b4e5`,
  txCount:   1200 + i * 5,
  timestamp: i === 0 ? 'just now' : `${i * 2} mins ago`,
  size:      420 + i * 12,
}));

// ---------------------------------------------------------------------------
// Transactions
// ---------------------------------------------------------------------------
export const MOCK_TRANSACTIONS: Transaction[] = [
  { id: 'ab12ef34', type: 'SEND',    amount: '0.52 BTC',  from: 'ALPHA_VAULT', to: 'QA_HOT',     status: 'confirmed', timestamp: '1 min ago'  },
  { id: 'cd56gh78', type: 'RECEIVE', amount: '1.00 BTC',  to: 'POLICY_SIM',                       status: 'pending',   timestamp: '3 mins ago' },
  { id: 'ij90kl12', type: 'SEND',    amount: '0.10 BTC',  from: 'QA_HOT',     to: 'COLDSTACK',   status: 'confirmed', timestamp: '5 mins ago' },
  { id: 'mn34op56', type: 'DRIP',    amount: '0.50 BTC',  to: 'QA_HOT',                           status: 'pending',   timestamp: '8 mins ago' },
  { id: 'qr78st90', type: 'SEND',    amount: '2.00 BTC',  from: 'COLDSTACK',  to: 'ALPHA_VAULT', status: 'confirmed', timestamp: '12 mins ago'},
];

// ---------------------------------------------------------------------------
// Network Status
// ---------------------------------------------------------------------------
export const MOCK_NETWORK_STATUS: NetworkStatus = {
  connected:   true,
  blockHeight: 437_210,
  peerCount:   4,
  mempoolSize: 1_248,
  hashrate:    '1.21 TH/s',
  difficulty:  '0.000001',
};

// ---------------------------------------------------------------------------
// Mempool
// ---------------------------------------------------------------------------
export const MOCK_MEMPOOL: MempoolEntry[] = [
  { txid: 'ab12ef34', fee: '142 sat/vB', size: 226,  status: 'pending' },
  { txid: 'cd56gh78', fee: '98 sat/vB',  size: 141,  status: 'pending' },
  { txid: 'ij90kl12', fee: '210 sat/vB', size: 374,  status: 'pending' },
  { txid: 'mn34op56', fee: '55 sat/vB',  size: 192,  status: 'pending' },
  { txid: 'qr78st90', fee: '320 sat/vB', size: 509,  status: 'confirmed'},
];

// ---------------------------------------------------------------------------
// Traffic Log
// ---------------------------------------------------------------------------
export const MOCK_TRAFFIC: TrafficLogEntry[] = [
  { id: 'tx/ab12ef34', action: 'BROADCAST', detail: '0.52 BTC -> QA_HOT',        colorClass: 'text-status-link',      timestamp: '1 min ago'  },
  { id: 'miner',       action: 'AUTO-MINE', detail: '3 blocks generated',        colorClass: 'text-status-confirmed', timestamp: '2 mins ago' },
  { id: 'wallet',      action: 'DRIP',      detail: '0.5 BTC -> QA_HOT',         colorClass: 'text-status-wallet',    timestamp: '8 mins ago' },
  { id: 'mempool',     action: 'PENDING',   detail: '24 tx waiting',             colorClass: 'text-status-pending',   timestamp: '10 mins ago'},
  { id: 'policy',      action: 'SIM',       detail: 'POLICY_SIM threshold hit',  colorClass: 'text-status-error',     timestamp: '15 mins ago'},
];

// ---------------------------------------------------------------------------
// Block Detail
// ---------------------------------------------------------------------------
export const MOCK_BLOCK_DETAIL: BlockDetail = {
  height: 437210,
  hash: '00000000000000000000ac93f8a1f2c0d9b4e500',
  confirmations: 1,
  timestamp: 'just now',
  txCount: 1200,
  size: 1_254_320,
  weight: 3_998_400,
  version: 536870912,
  merkleRoot: 'a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2',
  bits: '207fffff',
  nonce: 2,
  difficulty: '0.000001',
  previousHash: '00000000000000000001ac93f8a1f2c0d9b4e501',
  nextHash: undefined,
};

export const MOCK_BLOCK_TRANSACTIONS: BlockTransaction[] = [
  { txid: 'ab12ef34cd56gh78ij90kl12mn34op56qr78st90', type: 'coinbase', inputCount: 1, outputCount: 1, totalInput: '0.00000000',  totalOutput: '3.125 BTC', fee: '0.00000000', size: 141, status: 'confirmed' },
  { txid: 'cd56gh78ij90kl12mn34op56qr78st90ab12ef34', type: 'send',    inputCount: 2, outputCount: 2, totalInput: '1.52 BTC',    totalOutput: '1.51 BTC',  fee: '0.01 BTC',   size: 226, status: 'confirmed' },
  { txid: 'ij90kl12mn34op56qr78st90ab12ef34cd56gh78', type: 'send',    inputCount: 1, outputCount: 2, totalInput: '0.52 BTC',    totalOutput: '0.51 BTC',  fee: '0.01 BTC',   size: 189, status: 'confirmed' },
  { txid: 'mn34op56qr78st90ab12ef34cd56gh78ij90kl12', type: 'send',    inputCount: 3, outputCount: 1, totalInput: '5.00 BTC',    totalOutput: '4.99 BTC',  fee: '0.01 BTC',   size: 374, status: 'confirmed' },
  { txid: 'qr78st90ab12ef34cd56gh78ij90kl12mn34op56', type: 'receive', inputCount: 1, outputCount: 1, totalInput: '2.00 BTC',    totalOutput: '2.00 BTC',  fee: '0.00 BTC',   size: 192, status: 'confirmed' },
];
