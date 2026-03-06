use base64::Engine;
use serde_json::Value;

#[derive(Clone)]
pub struct BitcoinRpc {
    url: String,
    auth: String,
    client: reqwest::Client,
}

impl BitcoinRpc {
    pub fn new() -> Self {
        let host = std::env::var("BITCOIN_RPC_HOST").unwrap_or_else(|_| "bitcoind".into());
        let port = std::env::var("BITCOIN_RPC_PORT").unwrap_or_else(|_| "18443".into());
        let user = std::env::var("BITCOIN_RPC_USER").unwrap_or_else(|_| "regtest".into());
        let pass = std::env::var("BITCOIN_RPC_PASS").unwrap_or_else(|_| "regtest".into());

        let url = format!("http://{}:{}", host, port);
        let auth =
            base64::engine::general_purpose::STANDARD.encode(format!("{}:{}", user, pass));

        Self {
            url,
            auth,
            client: reqwest::Client::new(),
        }
    }

    pub async fn call(&self, method: &str, params: Value) -> Result<Value, RpcError> {
        let body = serde_json::json!({
            "jsonrpc": "1.0",
            "id": "btc-regtest-server",
            "method": method,
            "params": params,
        });

        let resp = self
            .client
            .post(&self.url)
            .header("Authorization", format!("Basic {}", self.auth))
            .header("Content-Type", "application/json")
            .json(&body)
            .send()
            .await
            .map_err(|e| RpcError::Transport(e.to_string()))?;

        let json: Value = resp
            .json()
            .await
            .map_err(|e| RpcError::Parse(e.to_string()))?;

        if let Some(err) = json.get("error") {
            if !err.is_null() {
                return Err(RpcError::Rpc(err.to_string()));
            }
        }

        Ok(json["result"].clone())
    }

    /// Ensure the default wallet exists and is loaded.
    /// Tries createwallet first; if it already exists, falls back to loadwallet.
    /// Panics on startup if neither succeeds (fail fast is safer than silent failure).
    pub async fn ensure_wallet(&self) {
        let create_result = self
            .call(
                "createwallet",
                serde_json::json!(["default", false, false, "", false, true, true]),
            )
            .await;

        match create_result {
            Ok(_) => {
                tracing::info!("wallet 'default' created");
                return;
            }
            Err(RpcError::Rpc(ref e)) if e.contains("already exists") || e.contains("Database already exists") => {
                tracing::info!("wallet 'default' already exists, loading...");
            }
            Err(e) => {
                tracing::warn!("createwallet failed ({}), attempting loadwallet...", e);
            }
        }

        match self.call("loadwallet", serde_json::json!(["default"])).await {
            Ok(_) => tracing::info!("wallet 'default' loaded"),
            Err(RpcError::Rpc(ref e)) if e.contains("already loaded") => {
                tracing::info!("wallet 'default' already loaded");
            }
            Err(e) => {
                panic!("fatal: could not create or load wallet 'default': {}", e);
            }
        }
    }
}

#[derive(Debug)]
pub enum RpcError {
    Transport(String),
    Parse(String),
    Rpc(String),
}

impl std::fmt::Display for RpcError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            RpcError::Transport(e) => write!(f, "transport error: {}", e),
            RpcError::Parse(e) => write!(f, "parse error: {}", e),
            RpcError::Rpc(e) => write!(f, "rpc error: {}", e),
        }
    }
}
