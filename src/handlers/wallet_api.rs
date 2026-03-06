// src/handlers/wallet_api.rs

use crate::wallet_store::WalletStore;
use axum::{
    extract::{Path, State},
    http::StatusCode,
    Json,
};
use serde::{Deserialize, Serialize};
use std::sync::Arc;

// -------------------------------------------------------------------------
// Request / response types
// -------------------------------------------------------------------------

#[derive(Deserialize)]
pub struct CreateWalletRequest {
    pub label: String,
}

#[derive(Serialize)]
pub struct WalletResponse {
    pub id: String,
    pub label: String,
    pub network: String,
    pub address: String,
    pub public_key: String,
    pub private_key_wif: String,
    pub created_at: u64,
}

impl From<crate::wallet_store::WalletEntry> for WalletResponse {
    fn from(e: crate::wallet_store::WalletEntry) -> Self {
        Self {
            id: e.id,
            label: e.label,
            network: e.network,
            address: e.address,
            public_key: e.public_key,
            private_key_wif: e.private_key_wif,
            created_at: e.created_at,
        }
    }
}

// -------------------------------------------------------------------------
// Handlers
// -------------------------------------------------------------------------

/// GET /api/wallets
pub async fn list_wallets(
    State(store): State<Arc<WalletStore>>,
) -> Json<Vec<WalletResponse>> {
    let wallets = store.list().into_iter().map(Into::into).collect();
    Json(wallets)
}

/// POST /api/wallets  { "label": "alice" }
pub async fn create_wallet(
    State(store): State<Arc<WalletStore>>,
    Json(body): Json<CreateWalletRequest>,
) -> Result<(StatusCode, Json<WalletResponse>), (StatusCode, String)> {
    if body.label.trim().is_empty() {
        return Err((StatusCode::BAD_REQUEST, "label is required".into()));
    }
    // Check for duplicate id
    let id_candidate = body.label
        .chars()
        .map(|c| if c.is_alphanumeric() { c.to_ascii_lowercase() } else { '-' })
        .collect::<String>()
        .trim_matches('-')
        .to_string();
    if store.get(&id_candidate).is_some() {
        return Err((StatusCode::CONFLICT, format!("wallet '{}' already exists", id_candidate)));
    }
    let entry = store.create(body.label.trim());
    Ok((StatusCode::CREATED, Json(entry.into())))
}

/// GET /api/wallets/:id
pub async fn get_wallet(
    State(store): State<Arc<WalletStore>>,
    Path(id): Path<String>,
) -> Result<Json<WalletResponse>, StatusCode> {
    store
        .get(&id)
        .map(|e| Json(e.into()))
        .ok_or(StatusCode::NOT_FOUND)
}

/// DELETE /api/wallets/:id
pub async fn delete_wallet(
    State(store): State<Arc<WalletStore>>,
    Path(id): Path<String>,
) -> StatusCode {
    if store.delete(&id) {
        StatusCode::NO_CONTENT
    } else {
        StatusCode::NOT_FOUND
    }
}
