mod error;
mod handlers;
mod miner;
mod rpc;
mod state;
mod wallet_store;

use axum::{
    routing::{get, post},
    Router,
};
use std::sync::Arc;
use tower_http::cors::CorsLayer;
use tracing::info;

use handlers::{action, info, mempool_api, miner_control, query, wallet_api};
use state::AppInner;
use wallet_store::WalletStore;

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt::init();

    let default_interval: u64 = std::env::var("MINER_INTERVAL_MS")
        .unwrap_or_else(|_| "0".into())
        .parse()
        .unwrap_or(0);

    let default_enabled: bool = std::env::var("MINER_ENABLED")
        .unwrap_or_else(|_| "false".into())
        .parse()
        .unwrap_or(false);

    let state = AppInner::new(default_enabled, default_interval);

    // Ensure wallet is ready before accepting requests
    state.rpc.ensure_wallet().await;

    // Spawn the background auto-miner
    tokio::spawn(miner::miner_loop(Arc::clone(&state)));

    // Wallet store — persists to $DATA_DIR/wallets.json
    let data_dir = std::path::PathBuf::from(
        std::env::var("DATA_DIR").unwrap_or_else(|_| "./data".to_string()),
    );
    let wallet_store = Arc::new(WalletStore::new(&data_dir));

    let port: u16 = std::env::var("API_PORT")
        .unwrap_or_else(|_| "3030".into())
        .parse()
        .unwrap_or(3030);

    // Wallet routes need their own sub-router with WalletStore state
    let wallet_router = Router::new()
        .route("/api/wallets", get(wallet_api::list_wallets).post(wallet_api::create_wallet))
        .route(
            "/api/wallets/:id",
            get(wallet_api::get_wallet).delete(wallet_api::delete_wallet),
        )
        .with_state(wallet_store);

    let app = Router::new()
        // Info
        .route("/health", get(info::health))
        .route("/chain-info", get(info::chain_info))
        .route("/mempool", get(info::mempool))
        .route("/wallet-balance", get(info::wallet_balance))
        // Queries
        .route("/tx", get(query::get_tx))
        .route("/block", get(query::get_block))
        .route("/utxos", get(query::get_utxos))
        // Actions
        .route("/faucet", post(action::faucet))
        .route("/broadcast", post(action::broadcast))
        .route("/mine", post(action::mine))
        .route("/decode", post(action::decode_tx))
        .route("/new-address", get(action::new_address))
        // Auto-miner control
        .route(
            "/miner",
            get(miner_control::get_miner_config).post(miner_control::set_miner_config),
        )
        // mempool.space-compatible API
        .route("/api/blocks", get(mempool_api::get_blocks))
        .route("/api/blocks/:height", get(mempool_api::get_block_at_height))
        .route("/api/block/:hash", get(mempool_api::get_block_by_hash))
        .route("/api/block/:hash/txids", get(mempool_api::get_block_txids))
        .route("/api/block/:hash/txs", get(mempool_api::get_block_txs))
        .route("/api/tx/:txid", get(mempool_api::get_tx))
        .route("/api/tx", post(mempool_api::broadcast_tx))
        .route("/api/address/:address", get(mempool_api::get_address))
        .route("/api/address/:address/txs", get(mempool_api::get_address_txs))
        .route("/api/address/:address/utxo", get(mempool_api::get_address_utxo))
        .route("/api/mempool", get(mempool_api::get_mempool))
        .route("/api/mempool/txids", get(mempool_api::get_mempool_txids))
        .route("/api/mempool/recent", get(mempool_api::get_mempool_recent))
        .route("/api/fee-estimates", get(mempool_api::get_fee_estimates))
        .with_state(state)
        .layer(CorsLayer::permissive())
        .merge(wallet_router);

    let addr = format!("0.0.0.0:{}", port);
    info!("btc-regtest-server listening on {}", addr);

    let listener = tokio::net::TcpListener::bind(&addr).await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
