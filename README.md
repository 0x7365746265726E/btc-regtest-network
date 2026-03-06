# btc-regtest-server

A managed Bitcoin regtest chain with a Rust API server for testing policy builders, transaction workflows, and Bitcoin applications.

## Quick Start

```bash
docker compose -f deploy/docker-compose.yml up --build -d
```

The API will be available at `http://localhost:3030`.

## API Endpoints

### Info

| Method | Endpoint           | Description                       |
|--------|--------------------|-----------------------------------|
| GET    | `/health`          | Health check (verifies bitcoind)  |
| GET    | `/chain-info`      | Block height, best hash, etc.     |
| GET    | `/mempool`         | List mempool transaction IDs      |
| GET    | `/wallet-balance`  | Server wallet balance             |

### Queries

| Method | Endpoint   | Params          | Description                      |
|--------|------------|-----------------|----------------------------------|
| GET    | `/tx`      | `?txid=<txid>`  | Get decoded transaction details  |
| GET    | `/block`   | `?hash=<hash>`  | Get block by hash (verbosity=2)  |
| GET    | `/utxos`   | `?address=<addr>`| Scan UTXO set for address       |

### Actions

| Method | Endpoint        | Body                                           | Description                          |
|--------|-----------------|-------------------------------------------------|--------------------------------------|
| POST   | `/faucet`       | `{"address": "...", "amount": 1.0}`            | Send regtest BTC to an address       |
| POST   | `/broadcast`    | `{"hex": "..."}`                                | Broadcast a signed raw transaction   |
| POST   | `/mine`         | `{"blocks": 1, "address": "..."}`              | Mine blocks (address is optional)    |
| POST   | `/decode`       | `{"hex": "..."}`                                | Decode raw tx hex without broadcast  |
| GET    | `/new-address`  | —                                               | Generate a new wallet address        |

### Example Usage

```bash
# Get chain info
curl http://localhost:3030/chain-info

# Get a new address
curl http://localhost:3030/new-address

# Request faucet funds
curl -X POST http://localhost:3030/faucet \
  -H "Content-Type: application/json" \
  -d '{"address": "bcrt1q...", "amount": 5.0}'

# Mine a block (confirms pending transactions)
curl -X POST http://localhost:3030/mine \
  -H "Content-Type: application/json" \
  -d '{"blocks": 1}'

# Broadcast a signed transaction
curl -X POST http://localhost:3030/broadcast \
  -H "Content-Type: application/json" \
  -d '{"hex": "0200000001..."}'

# Check UTXOs for an address
curl "http://localhost:3030/utxos?address=bcrt1q..."
```

## Architecture

```
┌─────────────────────┐       ┌──────────────────────┐
│   External Client   │──────▶│   Rust API Server     │
│  (policy builder,   │ HTTP  │   (axum, port 3030)   │
│   test harness)     │       │                       │
└─────────────────────┘       └──────────┬────────────┘
                                         │ JSON-RPC
                                         ▼
                              ┌──────────────────────┐
                              │   Bitcoin Core        │
                              │   (regtest, port      │
                              │    18443)             │
                              └──────────────────────┘
```

## AWS Deployment

### Option 1: EC2 (Simplest)

1. Launch an EC2 instance (t3.medium or larger, Ubuntu 24.04)
2. Install Docker + Docker Compose:
   ```bash
   sudo apt update && sudo apt install -y docker.io docker-compose-v2
   sudo usermod -aG docker $USER
   ```
3. Clone the repo and start:
   ```bash
   git clone <your-repo> && cd btc-regtest-server
   docker compose -f deploy/docker-compose.yml up --build -d
   ```
4. Configure the security group:
   - Inbound: TCP 3030 (API) from your team's IPs or VPN CIDR
   - **Do NOT** expose 18443 (raw RPC) publicly
5. Optionally put an ALB or Nginx reverse proxy in front with TLS.

### Option 2: ECS Fargate

Create a `task-definition.json` with two containers (bitcoind + api) sharing a task network. Use an ALB target group pointing to port 3030. The `bitcoin-data` volume should be an EFS mount for persistence.

### Option 3: Lightsail (Budget)

A $10/mo Lightsail instance with 2GB RAM is enough for regtest. Same Docker Compose setup — just open port 3030 in the Lightsail firewall.

### Security Notes

- The regtest chain has **no real value** — but you should still restrict access so only your team can mine/broadcast.
- Add an API key middleware or put it behind a VPN/bastion if it's internet-facing.
- Never expose the raw Bitcoin RPC port (18443) to the public internet.

## Environment Variables

| Variable            | Default     | Description               |
|---------------------|-------------|---------------------------|
| `API_PORT`          | `3030`      | Port for the HTTP API     |
| `BITCOIN_RPC_HOST`  | `bitcoind`  | Bitcoin Core hostname     |
| `BITCOIN_RPC_PORT`  | `18443`     | Bitcoin Core RPC port     |
| `BITCOIN_RPC_USER`  | `regtest`   | RPC username              |
| `BITCOIN_RPC_PASS`  | `regtest`   | RPC password              |
| `RUST_LOG`          | `info`      | Log level                 |

## Development

```bash
# Run bitcoind only
docker compose -f deploy/docker-compose.yml up bitcoind -d

# Run the API locally against dockerized bitcoind
BITCOIN_RPC_HOST=localhost cargo run

# Logs
docker compose -f deploy/docker-compose.yml logs -f api
docker compose -f deploy/docker-compose.yml logs -f bitcoind
```

## Resetting the Chain

```bash
docker compose -f deploy/docker-compose.yml down -v
docker compose -f deploy/docker-compose.yml up --build -d
```
