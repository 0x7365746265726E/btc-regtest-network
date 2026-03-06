use std::sync::atomic::Ordering;

use axum::{
    extract::{Json, State},
    http::StatusCode,
    response::IntoResponse,
};
use serde::{Deserialize, Serialize};
use tracing::info;

use crate::error::err_response;
use crate::state::AppState;

#[derive(Deserialize)]
pub struct MinerConfigRequest {
    /// Enable or disable the auto-miner.
    pub enabled: Option<bool>,
    /// Mining interval in milliseconds. e.g. 10000 = one block every 10s.
    pub interval_ms: Option<u64>,
    /// Blocks to generate per tick. Default 1.
    pub blocks_per_tick: Option<u64>,
    /// Address to mine to. Empty string = use internal wallet.
    pub mine_address: Option<String>,
}

#[derive(Serialize)]
pub struct MinerConfigResponse {
    pub enabled: bool,
    pub interval_ms: u64,
    pub blocks_per_tick: u64,
    pub mine_address: Option<String>,
}

/// GET /miner — current miner configuration
pub async fn get_miner_config(State(state): State<AppState>) -> impl IntoResponse {
    let addr = state.miner.mine_address.read().await.clone();
    Json(MinerConfigResponse {
        enabled: state.miner.enabled.load(Ordering::Relaxed),
        interval_ms: state.miner.interval_ms.load(Ordering::Relaxed),
        blocks_per_tick: state.miner.blocks_per_tick.load(Ordering::Relaxed),
        mine_address: addr,
    })
}

/// POST /miner — update miner config on the fly
///
/// Examples:
///   Start mining every 10s:  {"enabled": true, "interval_ms": 10000}
///   Speed up to every 2s:    {"interval_ms": 2000}
///   5 blocks per tick:       {"blocks_per_tick": 5}
///   Pause:                   {"enabled": false}
///   Mine to specific addr:   {"mine_address": "bcrt1q..."}
pub async fn set_miner_config(
    State(state): State<AppState>,
    Json(req): Json<MinerConfigRequest>,
) -> impl IntoResponse {
    if let Some(interval) = req.interval_ms {
        if interval > 0 && interval < 500 {
            return Err(err_response(
                StatusCode::BAD_REQUEST,
                "interval_ms must be 0 (paused) or >= 500ms",
            ));
        }
        state.miner.interval_ms.store(interval, Ordering::Relaxed);
        info!("Miner interval set to {}ms", interval);
    }

    if let Some(enabled) = req.enabled {
        state.miner.enabled.store(enabled, Ordering::Relaxed);
        info!("Miner enabled: {}", enabled);
    }

    if let Some(bpt) = req.blocks_per_tick {
        let clamped = bpt.clamp(1, 100);
        state
            .miner
            .blocks_per_tick
            .store(clamped, Ordering::Relaxed);
        info!("Miner blocks_per_tick set to {}", clamped);
    }

    if let Some(addr) = req.mine_address {
        let mut lock = state.miner.mine_address.write().await;
        if addr.is_empty() {
            *lock = None;
            info!("Miner address cleared (will use internal wallet)");
        } else {
            info!("Miner address set to {}", addr);
            *lock = Some(addr);
        }
    }

    // Wake the miner loop so it picks up changes immediately
    state.miner.notify.notify_one();

    let addr = state.miner.mine_address.read().await.clone();
    Ok(Json(MinerConfigResponse {
        enabled: state.miner.enabled.load(Ordering::Relaxed),
        interval_ms: state.miner.interval_ms.load(Ordering::Relaxed),
        blocks_per_tick: state.miner.blocks_per_tick.load(Ordering::Relaxed),
        mine_address: addr,
    }))
}
