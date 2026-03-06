use axum::{
    extract::{Query, State},
    http::StatusCode,
    response::IntoResponse,
    Json,
};
use serde::Deserialize;

use crate::error::err_response;
use crate::state::AppState;

#[derive(Deserialize)]
pub struct TxQuery {
    pub txid: String,
}

#[derive(Deserialize)]
pub struct BlockQuery {
    pub hash: String,
}

#[derive(Deserialize)]
pub struct UtxoQuery {
    pub address: String,
}

pub async fn get_tx(
    State(state): State<AppState>,
    Query(q): Query<TxQuery>,
) -> impl IntoResponse {
    state
        .rpc
        .call("getrawtransaction", serde_json::json!([q.txid, true]))
        .await
        .map(Json)
        .map_err(|e| err_response(StatusCode::NOT_FOUND, e))
}

pub async fn get_block(
    State(state): State<AppState>,
    Query(q): Query<BlockQuery>,
) -> impl IntoResponse {
    state
        .rpc
        .call("getblock", serde_json::json!([q.hash, 2]))
        .await
        .map(Json)
        .map_err(|e| err_response(StatusCode::NOT_FOUND, e))
}

pub async fn get_utxos(
    State(state): State<AppState>,
    Query(q): Query<UtxoQuery>,
) -> impl IntoResponse {
    let descriptor = format!("addr({})", q.address);
    state
        .rpc
        .call("scantxoutset", serde_json::json!(["start", [descriptor]]))
        .await
        .map(Json)
        .map_err(|e| err_response(StatusCode::INTERNAL_SERVER_ERROR, e))
}
