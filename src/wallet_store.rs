// src/wallet_store.rs
// Persistent JSON-backed wallet store. Generates keys locally using the
// bitcoin crate (same approach as wallet_cli). No Bitcoin Core RPC needed.

use bitcoin::{
    key::CompressedPublicKey,
    secp256k1::{All, Secp256k1, SecretKey},
    Address, Network, PrivateKey,
};
use rand::rngs::OsRng;
use serde::{Deserialize, Serialize};
use std::{
    fs,
    path::{Path, PathBuf},
    sync::Mutex,
};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct WalletEntry {
    pub id: String,            // unique slug (label)
    pub label: String,
    pub network: String,
    pub public_key: String,
    pub address: String,
    pub private_key_wif: String,
    pub created_at: u64,       // unix timestamp
}

pub struct WalletStore {
    path: PathBuf,
    lock: Mutex<()>,
}

impl WalletStore {
    pub fn new(data_dir: &Path) -> Self {
        fs::create_dir_all(data_dir).ok();
        Self {
            path: data_dir.join("wallets.json"),
            lock: Mutex::new(()),
        }
    }

    pub fn list(&self) -> Vec<WalletEntry> {
        let _g = self.lock.lock().unwrap();
        self.read()
    }

    pub fn get(&self, id: &str) -> Option<WalletEntry> {
        self.list().into_iter().find(|w| w.id == id)
    }

    pub fn create(&self, label: &str) -> WalletEntry {
        let _g = self.lock.lock().unwrap();

        let secp = Secp256k1::new();
        let mut rng = OsRng;
        let entry = Self::generate(label, &secp, &mut rng);

        let mut wallets = self.read();
        wallets.push(entry.clone());
        self.write(&wallets);
        entry
    }

    pub fn delete(&self, id: &str) -> bool {
        let _g = self.lock.lock().unwrap();
        let mut wallets = self.read();
        let before = wallets.len();
        wallets.retain(|w| w.id != id);
        if wallets.len() < before {
            self.write(&wallets);
            true
        } else {
            false
        }
    }

    // -----------------------------------------------------------------------

    fn generate(label: &str, secp: &Secp256k1<All>, rng: &mut OsRng) -> WalletEntry {
        let secret_key = SecretKey::new(rng);
        let private_key = PrivateKey::new(secret_key, Network::Regtest);
        let public_key = private_key.public_key(secp);
        let compressed = CompressedPublicKey::try_from(public_key)
            .expect("generated keys are always compressed");
        let address = Address::p2wpkh(&compressed, Network::Regtest);

        // Sanitize label → slug (alphanumeric + dash)
        let id = label
            .chars()
            .map(|c| if c.is_alphanumeric() { c.to_ascii_lowercase() } else { '-' })
            .collect::<String>()
            .trim_matches('-')
            .to_string();
        let id = if id.is_empty() {
            format!("wallet-{}", uuid_short())
        } else {
            id
        };

        let created_at = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .unwrap_or_default()
            .as_secs();

        WalletEntry {
            id,
            label: label.to_string(),
            network: "regtest".to_string(),
            public_key: compressed.to_string(),
            address: address.to_string(),
            private_key_wif: private_key.to_wif(),
            created_at,
        }
    }

    fn read(&self) -> Vec<WalletEntry> {
        if !self.path.exists() {
            return Vec::new();
        }
        let data = fs::read_to_string(&self.path).unwrap_or_default();
        if data.trim().is_empty() {
            return Vec::new();
        }
        serde_json::from_str(&data).unwrap_or_default()
    }

    fn write(&self, wallets: &[WalletEntry]) {
        if let Ok(json) = serde_json::to_string_pretty(wallets) {
            fs::write(&self.path, json).ok();
        }
    }
}

fn uuid_short() -> String {
    use std::time::{SystemTime, UNIX_EPOCH};
    let t = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .subsec_nanos();
    format!("{:08x}", t)
}
