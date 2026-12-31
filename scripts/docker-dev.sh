#!/bin/bash
set -e
echo "Starting Docker development environment..."
docker compose -f docker-compose.dev.yml up -d
echo "Ready: http://localhost:8081"
