use std::sync::{
    atomic::{AtomicBool, AtomicU64},
    Arc,
};
use tokio::sync::{Notify, RwLock};

use crate::rpc::BitcoinRpc;

pub type AppState = Arc<AppInner>;

pub struct AppInner {
    pub rpc: BitcoinRpc,
    pub miner: MinerState,
}

pub struct MinerState {
    /// Mining interval in milliseconds. 0 = paused.
    pub interval_ms: AtomicU64,
    /// Whether the auto-miner is enabled.
    pub enabled: AtomicBool,
    /// Poke this to wake the miner loop immediately on config change.
    pub notify: Notify,
    /// Optional address to mine coinbase rewards to.
    pub mine_address: RwLock<Option<String>>,
    /// How many blocks to generate per tick.
    pub blocks_per_tick: AtomicU64,
}

impl AppInner {
    pub fn new(default_enabled: bool, default_interval_ms: u64) -> AppState {
        Arc::new(Self {
            rpc: BitcoinRpc::new(),
            miner: MinerState {
                interval_ms: AtomicU64::new(default_interval_ms),
                enabled: AtomicBool::new(default_enabled),
                notify: Notify::new(),
                mine_address: RwLock::new(None),
                blocks_per_tick: AtomicU64::new(1),
            },
        })
    }

    /// Get the configured mining address, or generate one from the internal wallet.
    pub async fn get_mining_address(&self) -> Result<String, crate::rpc::RpcError> {
        let lock = self.miner.mine_address.read().await;
        if let Some(ref addr) = *lock {
            return Ok(addr.clone());
        }
        drop(lock);

        self.rpc.ensure_wallet().await;
        let addr = self
            .rpc
            .call("getnewaddress", serde_json::json!([]))
            .await?;
        Ok(addr.as_str().unwrap_or("").to_string())
    }
}
