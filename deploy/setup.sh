#!/bin/bash
# Lightsail first-boot setup script
# Paste this into "Launch Script" when creating your Lightsail instance
# ⚠️  Replace YOUR_GITHUB_USERNAME before using

set -e

# Install Docker
apt-get update -y
apt-get install -y ca-certificates curl
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
chmod a+r /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] \
  https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" \
  > /etc/apt/sources.list.d/docker.list
apt-get update -y
apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# Allow ubuntu user to run docker
usermod -aG docker ubuntu

# Create app directory
mkdir -p /app
cd /app

# Pull docker-compose from GitHub
# ⚠️  Replace YOUR_GITHUB_USERNAME/btc-regtest-network with your actual repo
curl -fsSL https://raw.githubusercontent.com/YOUR_GITHUB_USERNAME/btc-regtest-network/main/deploy/docker-compose.yml \
  -o docker-compose.yml

# Log in to GHCR (public packages don't need auth, but set this up if repo is private)
# echo "$GHCR_TOKEN" | docker login ghcr.io -u YOUR_GITHUB_USERNAME --password-stdin

# Pull and start
docker compose pull
docker compose up -d

echo "Setup complete. Services starting..."
