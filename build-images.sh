#!/usr/bin/env bash
# Build the sandbox Docker images for each language.
# Run this ONCE before starting the platform.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DOCKER_DIR="$SCRIPT_DIR/backend/docker"

echo "==> Building Python sandbox image..."
docker build -t cep-python:latest "$DOCKER_DIR/python"

echo "==> Building JavaScript sandbox image..."
docker build -t cep-javascript:latest "$DOCKER_DIR/javascript"

echo "==> Building C++ sandbox image..."
docker build -t cep-cpp:latest "$DOCKER_DIR/cpp"

echo ""
echo "✅ All sandbox images built successfully."
echo "   You can now run: docker-compose up --build"
