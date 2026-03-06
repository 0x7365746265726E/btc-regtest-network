# -- Build stage --
FROM rust:1.85-bookworm AS builder

WORKDIR /app
COPY Cargo.toml Cargo.lock ./
# Create a dummy main to cache dependencies
RUN mkdir src && echo "fn main() {}" > src/main.rs
RUN cargo build --release 2>/dev/null || true

COPY src ./src
# Touch main.rs so cargo knows it changed
RUN touch src/main.rs && cargo build --release

# -- Runtime stage --
FROM debian:bookworm-slim

RUN apt-get update && apt-get install -y ca-certificates && rm -rf /var/lib/apt/lists/*

COPY --from=builder /app/target/release/btc-regtest-network /usr/local/bin/btc-regtest-network

ENV RUST_LOG=info
ENV API_PORT=3030
ENV BITCOIN_RPC_HOST=bitcoind
ENV BITCOIN_RPC_PORT=18443
ENV BITCOIN_RPC_USER=regtest
ENV BITCOIN_RPC_PASS=regtest

EXPOSE 3030

CMD ["btc-regtest-network"]
