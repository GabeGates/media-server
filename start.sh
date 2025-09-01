#!/bin/bash

echo "🎬 Starting Family Media Server..."

echo "Finding available port..."
python3 find_port.py

PORT=$(python3 -c "import json; print(json.load(open('server_config.json'))['port'])")
echo "Using port: $PORT"

# Setup domain
DOMAIN=$(./setup_domain.sh | tail -1)

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi

echo "Starting Node.js media server..."
node app.js
