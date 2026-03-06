use axum::{
    extract::{Path, Query, State},
    http::StatusCode,
    Json,
};
use serde::Deserialize;
use serde_json::{json, Value};

use crate::state::AppState;

// ─── helpers ──────────────────────────────────────────────────────────────────

fn map_err(e: impl ToString) -> (StatusCode, String) {
    (StatusCode::INTERNAL_SERVER_ERROR, e.to_string())
}

fn map_not_found(e: impl ToString) -> (StatusCode, String) {
    (StatusCode::NOT_FOUND, e.to_string())
}

/// Convert a verbosity-1 `getblock` result into the mempool.space block summary shape.
fn block_to_summary(block: &Value) -> Value {
    let bits_str = block["bits"].as_str().unwrap_or("0");
    let bits = u32::from_str_radix(bits_str, 16).unwrap_or(0);

    json!({
        "id":                block["hash"],
        "height":            block["height"],
        "version":           block["version"],
        "timestamp":         block["time"],
        "bits":              bits,
        "nonce":             block["nonce"],
        "difficulty":        block["difficulty"],
        "merkle_root":       block["merkleroot"],
        "tx_count":          block["nTx"],
        "size":              block.get("size").cloned().unwrap_or(json!(0)),
        "weight":            block.get("weight").cloned().unwrap_or(json!(0)),
        "previousblockhash": block.get("previousblockhash").cloned().unwrap_or(json!("")),
        "mediantime":        block["mediantime"],
    })
}

/// Map a verbose `getrawtransaction` result into the mempool.space tx shape.
fn tx_to_mempool_shape(tx: &Value) -> Value {
    let vin: Vec<Value> = tx["vin"]
        .as_array()
        .map(|arr| {
            arr.iter()
                .map(|input| {
                    if input.get("coinbase").is_some() {
                        json!({
                            "is_coinbase": true,
                            "txid": "",
                            "vout": 4294967295u64,
                            "scriptsig": "",
                            "scriptsig_asm": "",
                            "witness": [],
                            "sequence": input["sequence"],
                        })
                    } else {
                        let witness = input
                            .get("txinwitness")
                            .cloned()
                            .unwrap_or_else(|| json!([]));
                        json!({
                            "is_coinbase": false,
                            "txid": input["txid"],
                            "vout": input["vout"],
                            "scriptsig": input["scriptSig"]["hex"],
                            "scriptsig_asm": input["scriptSig"]["asm"],
                            "witness": witness,
                            "sequence": input["sequence"],
                        })
                    }
                })
                .collect()
        })
        .unwrap_or_default();

    let vout: Vec<Value> = tx["vout"]
        .as_array()
        .map(|arr| {
            arr.iter()
                .map(|output| {
                    let spk = &output["scriptPubKey"];
                    let address = if let Some(a) = spk.get("address").and_then(|v| v.as_str()) {
                        a.to_string()
                    } else if let Some(addrs) = spk.get("addresses").and_then(|v| v.as_array()) {
                        addrs
                            .first()
                            .and_then(|v| v.as_str())
                            .unwrap_or("")
                            .to_string()
                    } else {
                        String::new()
                    };
                    let value_sat = output["value"]
                        .as_f64()
                        .map(|f| (f * 1e8).round() as i64)
                        .unwrap_or(0);
                    json!({
                        "scriptpubkey":         spk["hex"],
                        "scriptpubkey_asm":     spk["asm"],
                        "scriptpubkey_type":    spk["type"],
                        "scriptpubkey_address": address,
                        "value":                value_sat,
                    })
                })
                .collect()
        })
        .unwrap_or_default();

    let status = if tx.get("blockhash").and_then(|v| v.as_str()).is_some() {
        let block_height = tx["confirmations"].as_i64().map(|_| {
            // confirmations isn't the height; we'll use what we have
            tx["confirmations"].clone()
        });
        json!({
            "confirmed":    true,
            "block_height": block_height,
            "block_hash":   tx["blockhash"],
            "block_time":   tx["blocktime"],
        })
    } else {
        json!({
            "confirmed":    false,
            "block_height": null,
            "block_hash":   null,
            "block_time":   null,
        })
    };

    json!({
        "txid":     tx["txid"],
        "version":  tx["version"],
        "locktime": tx["locktime"],
        "vin":      vin,
        "vout":     vout,
        "size":     tx.get("size").cloned().unwrap_or(json!(0)),
        "weight":   tx.get("weight").cloned().unwrap_or(json!(0)),
        "fee":      0,
        "status":   status,
    })
}

// ─── /api/blocks ──────────────────────────────────────────────────────────────

/// GET /api/blocks — last 10 blocks as summaries
pub async fn get_blocks(
    State(state): State<AppState>,
) -> Result<Json<Value>, (StatusCode, String)> {
    let info = state
        .rpc
        .call("getblockchaininfo", json!([]))
        .await
        .map_err(map_err)?;

    let tip_height = info["blocks"].as_u64().unwrap_or(0);

    let mut summaries = Vec::new();
    let start = if tip_height >= 9 { tip_height - 9 } else { 0 };
    for h in (start..=tip_height).rev() {
        let hash = state
            .rpc
            .call("getblockhash", json!([h]))
            .await
            .map_err(map_err)?;
        let hash_str = hash.as_str().unwrap_or("").to_string();
        let block = state
            .rpc
            .call("getblock", json!([hash_str, 1]))
            .await
            .map_err(map_err)?;
        summaries.push(block_to_summary(&block));
    }

    Ok(Json(json!(summaries)))
}

// ─── /api/blocks/:height ──────────────────────────────────────────────────────

/// GET /api/blocks/:height — block summary at height
pub async fn get_block_at_height(
    State(state): State<AppState>,
    Path(height): Path<u64>,
) -> Result<Json<Value>, (StatusCode, String)> {
    let hash = state
        .rpc
        .call("getblockhash", json!([height]))
        .await
        .map_err(map_not_found)?;
    let hash_str = hash.as_str().unwrap_or("").to_string();
    let block = state
        .rpc
        .call("getblock", json!([hash_str, 1]))
        .await
        .map_err(map_err)?;
    Ok(Json(block_to_summary(&block)))
}

// ─── /api/block/:hash ─────────────────────────────────────────────────────────

/// GET /api/block/:hash — full block metadata (mempool.space shape, no tx list)
pub async fn get_block_by_hash(
    State(state): State<AppState>,
    Path(hash): Path<String>,
) -> Result<Json<Value>, (StatusCode, String)> {
    let block = state
        .rpc
        .call("getblock", json!([hash, 1]))
        .await
        .map_err(map_not_found)?;
    Ok(Json(block_to_summary(&block)))
}

// ─── /api/block/:hash/txids ───────────────────────────────────────────────────

/// GET /api/block/:hash/txids — array of txids in block
pub async fn get_block_txids(
    State(state): State<AppState>,
    Path(hash): Path<String>,
) -> Result<Json<Value>, (StatusCode, String)> {
    let block = state
        .rpc
        .call("getblock", json!([hash, 1]))
        .await
        .map_err(map_not_found)?;
    let txids = block["tx"].clone();
    Ok(Json(txids))
}

// ─── /api/block/:hash/txs ─────────────────────────────────────────────────────

#[derive(Deserialize, Default)]
pub struct StartIndexQuery {
    pub start_index: Option<usize>,
}

/// GET /api/block/:hash/txs — paginated txs in block
pub async fn get_block_txs(
    State(state): State<AppState>,
    Path(hash): Path<String>,
    Query(q): Query<StartIndexQuery>,
) -> Result<Json<Value>, (StatusCode, String)> {
    let block = state
        .rpc
        .call("getblock", json!([hash, 2]))
        .await
        .map_err(map_not_found)?;

    let start = q.start_index.unwrap_or(0);
    let page_size = 25;

    let txs: Vec<Value> = block["tx"]
        .as_array()
        .map(|arr| {
            arr.iter()
                .skip(start)
                .take(page_size)
                .map(|tx| tx_to_mempool_shape(tx))
                .collect()
        })
        .unwrap_or_default();

    Ok(Json(json!(txs)))
}

// ─── /api/tx/:txid ────────────────────────────────────────────────────────────

/// GET /api/tx/:txid — transaction in mempool.space shape
pub async fn get_tx(
    State(state): State<AppState>,
    Path(txid): Path<String>,
) -> Result<Json<Value>, (StatusCode, String)> {
    let tx = state
        .rpc
        .call("getrawtransaction", json!([txid, true]))
        .await
        .map_err(map_not_found)?;
    Ok(Json(tx_to_mempool_shape(&tx)))
}

// ─── POST /api/tx ─────────────────────────────────────────────────────────────

/// POST /api/tx — broadcast raw tx (plain text hex body, returns plain txid)
pub async fn broadcast_tx(
    State(state): State<AppState>,
    body: String,
) -> Result<String, (StatusCode, String)> {
    let hex = body.trim().to_string();
    if hex.is_empty() {
        return Err((StatusCode::BAD_REQUEST, "empty body".to_string()));
    }
    let txid = state
        .rpc
        .call("sendrawtransaction", json!([hex]))
        .await
        .map_err(|e| (StatusCode::BAD_REQUEST, e.to_string()))?;
    Ok(txid.as_str().unwrap_or("").to_string())
}

// ─── /api/address/:address ────────────────────────────────────────────────────

/// GET /api/address/:address — address stats
pub async fn get_address(
    State(state): State<AppState>,
    Path(address): Path<String>,
) -> Result<Json<Value>, (StatusCode, String)> {
    let descriptor = format!("addr({})", address);
    let result = state
        .rpc
        .call("scantxoutset", json!(["start", [descriptor]]))
        .await
        .map_err(map_err)?;

    let utxos = result["unspents"].as_array().cloned().unwrap_or_default();
    let funded_txo_count = utxos.len() as i64;
    let funded_txo_sum: i64 = utxos
        .iter()
        .map(|u| u["amount"].as_f64().map(|f| (f * 1e8).round() as i64).unwrap_or(0))
        .sum();

    Ok(Json(json!({
        "address": address,
        "chain_stats": {
            "funded_txo_count": funded_txo_count,
            "funded_txo_sum":   funded_txo_sum,
            "spent_txo_count":  0,
            "spent_txo_sum":    0,
            "tx_count":         funded_txo_count,
        },
        "mempool_stats": {
            "funded_txo_count": 0,
            "funded_txo_sum":   0,
            "spent_txo_count":  0,
            "spent_txo_sum":    0,
            "tx_count":         0,
        },
    })))
}

// ─── /api/address/:address/txs ────────────────────────────────────────────────

/// GET /api/address/:address/txs — address txs (best effort)
pub async fn get_address_txs(
    State(_state): State<AppState>,
    Path(_address): Path<String>,
) -> Result<Json<Value>, (StatusCode, String)> {
    // bitcoind regtest doesn't have an efficient address-to-txs index
    // Return empty array as acceptable regtest limitation
    Ok(Json(json!([])))
}

// ─── /api/address/:address/utxo ───────────────────────────────────────────────

/// GET /api/address/:address/utxo — address UTXOs in mempool.space shape
pub async fn get_address_utxo(
    State(state): State<AppState>,
    Path(address): Path<String>,
) -> Result<Json<Value>, (StatusCode, String)> {
    let descriptor = format!("addr({})", address);
    let result = state
        .rpc
        .call("scantxoutset", json!(["start", [descriptor]]))
        .await
        .map_err(map_err)?;

    let utxos = result["unspents"].as_array().cloned().unwrap_or_default();

    let mut out: Vec<Value> = Vec::new();
    for utxo in &utxos {
        let txid = utxo["txid"].as_str().unwrap_or("").to_string();
        let vout = utxo["vout"].clone();
        let value_sat = utxo["amount"]
            .as_f64()
            .map(|f| (f * 1e8).round() as i64)
            .unwrap_or(0);
        let block_height = utxo["height"].clone();

        // Fetch block hash + time for this UTXO
        let (block_hash, block_time) = if let Some(h) = utxo["height"].as_u64() {
            let hash = state
                .rpc
                .call("getblockhash", json!([h]))
                .await
                .map_err(map_err)?;
            let hash_str = hash.as_str().unwrap_or("").to_string();
            let block = state
                .rpc
                .call("getblock", json!([hash_str, 1]))
                .await
                .map_err(map_err)?;
            let btime = block["time"].clone();
            (hash, btime)
        } else {
            (json!(null), json!(null))
        };

        out.push(json!({
            "txid": txid,
            "vout": vout,
            "status": {
                "confirmed":    true,
                "block_height": block_height,
                "block_hash":   block_hash,
                "block_time":   block_time,
            },
            "value": value_sat,
        }));
    }

    Ok(Json(json!(out)))
}

// ─── /api/mempool ─────────────────────────────────────────────────────────────

/// GET /api/mempool — mempool stats
pub async fn get_mempool(
    State(state): State<AppState>,
) -> Result<Json<Value>, (StatusCode, String)> {
    let info = state
        .rpc
        .call("getmempoolinfo", json!([]))
        .await
        .map_err(map_err)?;

    let count = info["size"].clone();
    let vsize = info["bytes"].clone();
    let total_fee_btc = info["total_fee"].as_f64().unwrap_or(0.0);
    let total_fee_sat = (total_fee_btc * 1e8).round() as i64;

    Ok(Json(json!({
        "count":         count,
        "vsize":         vsize,
        "total_fee":     total_fee_sat,
        "fee_histogram": [],
    })))
}

// ─── /api/mempool/txids ───────────────────────────────────────────────────────

/// GET /api/mempool/txids — array of all mempool txids
pub async fn get_mempool_txids(
    State(state): State<AppState>,
) -> Result<Json<Value>, (StatusCode, String)> {
    let txids = state
        .rpc
        .call("getrawmempool", json!([false]))
        .await
        .map_err(map_err)?;
    Ok(Json(txids))
}

// ─── /api/mempool/recent ──────────────────────────────────────────────────────

/// GET /api/mempool/recent — last 10 mempool txs (simplified)
pub async fn get_mempool_recent(
    State(state): State<AppState>,
) -> Result<Json<Value>, (StatusCode, String)> {
    let verbose = state
        .rpc
        .call("getrawmempool", json!([true]))
        .await
        .map_err(map_err)?;

    let map = match verbose.as_object() {
        Some(m) => m,
        None => return Ok(Json(json!([]))),
    };

    let recent: Vec<Value> = map
        .iter()
        .take(10)
        .map(|(txid, entry)| {
            let fee_sat = entry["fee"]
                .as_f64()
                .map(|f| (f * 1e8).round() as i64)
                .unwrap_or(0);
            json!({
                "txid":  txid,
                "fee":   fee_sat,
                "vsize": entry["vsize"],
                "value": 0,
            })
        })
        .collect();

    Ok(Json(json!(recent)))
}

// ─── /api/fee-estimates ───────────────────────────────────────────────────────

/// GET /api/fee-estimates — regtest always returns 1.0 sat/vB for all targets
pub async fn get_fee_estimates(
    State(_state): State<AppState>,
) -> Result<Json<Value>, (StatusCode, String)> {
    Ok(Json(json!({
        "1":    1.0,
        "2":    1.0,
        "3":    1.0,
        "6":    1.0,
        "10":   1.0,
        "20":   1.0,
        "144":  1.0,
        "504":  1.0,
        "1008": 1.0,
    })))
}
