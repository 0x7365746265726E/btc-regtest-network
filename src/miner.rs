use std::sync::atomic::Ordering;
use tracing::{error, info, warn};

use crate::state::AppState;

pub async fn miner_loop(state: AppState) {
    info!("Auto-miner task started (waiting for config)");

    loop {
        let enabled = state.miner.enabled.load(Ordering::Relaxed);
        let interval = state.miner.interval_ms.load(Ordering::Relaxed);

        if !enabled || interval == 0 {
            state.miner.notify.notified().await;
            continue;
        }

        // Sleep for the configured interval, but wake early on config change
        tokio::select! {
            _ = tokio::time::sleep(std::time::Duration::from_millis(interval)) => {}
            _ = state.miner.notify.notified() => {
                continue;
            }
        }

        // Re-check after sleep
        if !state.miner.enabled.load(Ordering::Relaxed) {
            continue;
        }

        let blocks = state
            .miner
            .blocks_per_tick
            .load(Ordering::Relaxed)
            .max(1);

        let address = match state.get_mining_address().await {
            Ok(a) => a,
            Err(e) => {
                warn!("Auto-miner: failed to get address: {}", e);
                continue;
            }
        };

        match state
            .rpc
            .call(
                "generatetoaddress",
                serde_json::json!([blocks, address]),
            )
            .await
        {
            Ok(hashes) => {
                let count = hashes.as_array().map(|a| a.len()).unwrap_or(0);
                let height = state
                    .rpc
                    .call("getblockchaininfo", serde_json::json!([]))
                    .await
                    .ok()
                    .and_then(|i| i["blocks"].as_u64())
                    .unwrap_or(0);
                info!(
                    "Auto-miner: generated {} block(s), height={} (every {}ms)",
                    count, height, interval
                );
            }
            Err(e) => {
                error!("Auto-miner: mining failed: {}", e);
            }
        }
    }
}
