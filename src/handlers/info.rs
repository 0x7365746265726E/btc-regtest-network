use axum::{extract::State, http::StatusCode, response::IntoResponse, Json};
use serde::Serialize;

use crate::error::err_response;
use crate::state::AppState;

#[derive(Serialize)]
pub struct ChainInfo {
    pub chain: String,
    pub blocks: u64,
    pub best_block_hash: String,
    pub difficulty: f64,
    pub mediantime: u64,
}

pub async fn health(State(state): State<AppState>) -> impl IntoResponse {
    match state
        .rpc
        .call("getblockchaininfo", serde_json::json!([]))
        .await
    {
        Ok(_) => (StatusCode::OK, Json(serde_json::json!({"status": "ok"}))),
        Err(e) => (
            StatusCode::SERVICE_UNAVAILABLE,
            Json(serde_json::json!({"status": "error", "message": e.to_string()})),
        ),
    }
}

pub async fn chain_info(State(state): State<AppState>) -> impl IntoResponse {
    match state
        .rpc
        .call("getblockchaininfo", serde_json::json!([]))
        .await
    {
        Ok(info) => {
            let ci = ChainInfo {
                chain: info["chain"].as_str().unwrap_or("regtest").to_string(),
                blocks: info["blocks"].as_u64().unwrap_or(0),
                best_block_hash: info["bestblockhash"].as_str().unwrap_or("").to_string(),
                difficulty: info["difficulty"].as_f64().unwrap_or(0.0),
                mediantime: info["mediantime"].as_u64().unwrap_or(0),
            };
            Ok(Json(ci))
        }
        Err(e) => Err(err_response(StatusCode::INTERNAL_SERVER_ERROR, e)),
    }
}

pub async fn mempool(State(state): State<AppState>) -> impl IntoResponse {
    state
        .rpc
        .call("getrawmempool", serde_json::json!([]))
        .await
        .map(Json)
        .map_err(|e| err_response(StatusCode::INTERNAL_SERVER_ERROR, e))
}

pub async fn wallet_balance(State(state): State<AppState>) -> impl IntoResponse {
    state.rpc.ensure_wallet().await;
    state
        .rpc
        .call("getbalances", serde_json::json!([]))
        .await
        .map(Json)
        .map_err(|e| err_response(StatusCode::INTERNAL_SERVER_ERROR, e))
}
