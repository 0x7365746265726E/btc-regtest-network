#!/usr/bin/env bash
set -euo pipefail

# ---------------------------------------------------------------------------
# btc-regtest-server setup
# Installs: just, tmux, docker, docker compose
# Usage: ./setup.sh
# ---------------------------------------------------------------------------

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

info()  { echo -e "${GREEN}[✓]${NC} $1"; }
warn()  { echo -e "${YELLOW}[!]${NC} $1"; }
error() { echo -e "${RED}[✗]${NC} $1"; }

check() {
    if command -v "$1" &>/dev/null; then
        info "$1 already installed ($(command -v "$1"))"
        return 0
    fi
    return 1
}

# ---------------------------------------------------------------------------
# tmux
# ---------------------------------------------------------------------------
install_tmux() {
    if check tmux; then return; fi
    warn "Installing tmux..."
    sudo apt-get update -qq
    sudo apt-get install -y -qq tmux
    info "tmux installed"
}

# ---------------------------------------------------------------------------
# just
# ---------------------------------------------------------------------------
install_just() {
    if check just; then return; fi
    warn "Installing just..."

    # Use the official installer
    curl -sSf https://just.systems/install.sh | bash -s -- --to /usr/local/bin
    info "just installed ($(just --version))"
}

# ---------------------------------------------------------------------------
# docker
# ---------------------------------------------------------------------------
install_docker() {
    if check docker; then
        # Make sure the daemon is running
        if ! sudo systemctl is-active --quiet docker 2>/dev/null; then
            warn "Docker installed but not running, starting..."
            sudo systemctl start docker
        fi
        return
    fi

    warn "Installing Docker..."

    # Remove old versions
    sudo apt-get remove -y docker docker-engine docker.io containerd runc 2>/dev/null || true

    sudo apt-get update -qq
    sudo apt-get install -y -qq ca-certificates curl gnupg

    # Add Docker GPG key
    sudo install -m 0755 -d /etc/apt/keyrings
    curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
    sudo chmod a+r /etc/apt/keyrings/docker.gpg

    # Add Docker repo
    echo \
        "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
        $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
        sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

    sudo apt-get update -qq
    sudo apt-get install -y -qq docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

    # Add current user to docker group so we don't need sudo
    sudo usermod -aG docker "$USER"

    sudo systemctl enable docker
    sudo systemctl start docker

    info "Docker installed ($(docker --version))"
    warn "You may need to log out and back in for docker group permissions to take effect"
}

# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------
main() {
    echo ""
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "  btc-regtest-server setup"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""

    # Check we're on a Debian/Ubuntu system
    if ! command -v apt-get &>/dev/null; then
        error "This script requires apt-get (Debian/Ubuntu). For other distros, install just, tmux, and docker manually."
        exit 1
    fi

    install_tmux
    install_just
    install_docker

    # Verify docker compose plugin
    if docker compose version &>/dev/null; then
        info "docker compose available ($(docker compose version --short))"
    else
        error "docker compose plugin not found — try: sudo apt-get install docker-compose-plugin"
        exit 1
    fi

    echo ""
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "  ✅ Setup complete!"
    echo ""
    echo "  Run:  just start"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""

    # Warn if docker group change needs re-login
    if ! groups | grep -q docker; then
        warn "Run 'newgrp docker' or log out/in for docker permissions, then: just start"
    fi
}

main "$@"