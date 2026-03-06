use axum::{
    extract::{Json, State},
    http::StatusCode,
};
use serde::{Deserialize, Serialize};
use tracing::info;

use crate::error::{err_response, ApiResult};
use crate::state::AppState;

// ---------------------------------------------------------------------------
// Request / Response types
// ---------------------------------------------------------------------------

#[derive(Deserialize)]
pub struct FaucetRequest {
    pub address: String,
    #[serde(default = "default_amount")]
    pub amount: f64,
}

fn default_amount() -> f64 {
    1.0
}

#[derive(Serialize)]
pub struct FaucetResponse {
    pub txid: String,
    pub amount: f64,
    pub address: String,
}

#[derive(Deserialize)]
pub struct BroadcastRequest {
    pub hex: String,
}

#[derive(Serialize)]
pub struct BroadcastResponse {
    pub txid: String,
}

#[derive(Deserialize)]
pub struct MineRequest {
    #[serde(default = "default_blocks")]
    pub blocks: u64,
    pub address: Option<String>,
}

fn default_blocks() -> u64 {
    1
}

#[derive(Serialize)]
pub struct MineResponse {
    pub block_hashes: Vec<String>,
    pub height: u64,
}

#[derive(Deserialize)]
pub struct DecodeRequest {
    pub hex: String,
}

// ---------------------------------------------------------------------------
// Handlers
// ---------------------------------------------------------------------------

pub async fn faucet(
    State(state): State<AppState>,
    Json(req): Json<FaucetRequest>,
) -> ApiResult<Json<FaucetResponse>> {
    if req.amount <= 0.0 || req.amount > 50.0 {
        return Err(err_response(
            StatusCode::BAD_REQUEST,
            "amount must be between 0 and 50 BTC",
        ));
    }

    state.rpc.ensure_wallet().await;

    let balance = state
        .rpc
        .call("getbalance", serde_json::json!([]))
        .await
        .unwrap_or(serde_json::json!(0.0));

    if balance.as_f64().unwrap_or(0.0) < req.amount {
        let addr = state
            .rpc
            .call("getnewaddress", serde_json::json!([]))
            .await
            .map_err(|e| err_response(StatusCode::INTERNAL_SERVER_ERROR, e))?;
        state
            .rpc
            .call(
                "generatetoaddress",
                serde_json::json!([101, addr.as_str().unwrap_or("")]),
            )
            .await
            .map_err(|e| err_response(StatusCode::INTERNAL_SERVER_ERROR, e))?;
        info!("Mined 101 blocks to fund wallet");
    }

    let txid = state
        .rpc
        .call(
            "sendtoaddress",
            serde_json::json!([req.address, req.amount]),
        )
        .await
        .map_err(|e| err_response(StatusCode::INTERNAL_SERVER_ERROR, e))?;

    let txid_str = txid.as_str().unwrap_or("").to_string();
    info!(
        "Faucet: sent {} BTC to {} (txid: {})",
        req.amount, req.address, txid_str
    );

    Ok(Json(FaucetResponse {
        txid: txid_str,
        amount: req.amount,
        address: req.address,
    }))
}

pub async fn broadcast(
    State(state): State<AppState>,
    Json(req): Json<BroadcastRequest>,
) -> ApiResult<Json<BroadcastResponse>> {
    if hex::decode(&req.hex).is_err() {
        return Err(err_response(StatusCode::BAD_REQUEST, "invalid hex encoding"));
    }

    let txid = state
        .rpc
        .call("sendrawtransaction", serde_json::json!([req.hex]))
        .await
        .map_err(|e| err_response(StatusCode::BAD_REQUEST, e))?;

    let txid_str = txid.as_str().unwrap_or("").to_string();
    info!("Broadcast tx: {}", txid_str);

    Ok(Json(BroadcastResponse { txid: txid_str }))

}           

pub async fn mine(
    State(state): State<AppState>,
    Json(req): Json<MineRequest>,
) -> ApiResult<Json<MineResponse>> {
    if req.blocks == 0 || req.blocks > 1000 {
        return Err(err_response(
            StatusCode::BAD_REQUEST,
            "blocks must be between 1 and 1000",
        ));
    }

    let address = match req.address {
        Some(addr) => addr,
        None => {
            state.rpc.ensure_wallet().await;
            let addr = state
                .rpc
                .call("getnewaddress", serde_json::json!([]))
                .await
                .map_err(|e| err_response(StatusCode::INTERNAL_SERVER_ERROR, e))?;
            addr.as_str().unwrap_or("").to_string()
        }
    };

    let hashes = state
        .rpc
        .call(
            "generatetoaddress",
            serde_json::json!([req.blocks, address]),
        )
        .await
        .map_err(|e| err_response(StatusCode::INTERNAL_SERVER_ERROR, e))?;

    let block_hashes: Vec<String> = hashes
        .as_array()
        .map(|arr| {
            arr.iter()
                .filter_map(|v| v.as_str().map(String::from))
                .collect()
        })
        .unwrap_or_default();

    let info = state
        .rpc
        .call("getblockchaininfo", serde_json::json!([]))
        .await
        .map_err(|e| err_response(StatusCode::INTERNAL_SERVER_ERROR, e))?;

    let height = info["blocks"].as_u64().unwrap_or(0);
    info!("Mined {} blocks, height now {}", req.blocks, height);

    Ok(Json(MineResponse {
        block_hashes,
        height,
    }))
}

pub async fn decode_tx(
    State(state): State<AppState>,
    Json(req): Json<DecodeRequest>,
) -> ApiResult<Json<serde_json::Value>> {
    state
        .rpc
        .call("decoderawtransaction", serde_json::json!([req.hex]))
        .await
        .map(Json)
        .map_err(|e| err_response(StatusCode::BAD_REQUEST, e))
}

pub async fn new_address(State(state): State<AppState>) -> ApiResult<Json<serde_json::Value>> {
    state.rpc.ensure_wallet().await;
    state
        .rpc
        .call("getnewaddress", serde_json::json!([]))
        .await
        .map(|addr| Json(serde_json::json!({"address": addr})))
        .map_err(|e| err_response(StatusCode::INTERNAL_SERVER_ERROR, e))
}
