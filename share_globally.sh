#!/bin/bash

echo "🌍 Setting up global access to your media server..."

# Check if ngrok is installed
if ! command -v ngrok &> /dev/null; then
    echo "Installing ngrok..."
    brew install ngrok
fi

# Get current port
PORT=$(python3 -c "import json; print(json.load(open('server_config.json'))['port'])" 2>/dev/null || echo "8001")

echo "Starting ngrok tunnel on port $PORT..."
echo "This will create a public URL that anyone can access."
echo ""
echo "⚠️  WARNING: This makes your videos accessible to ANYONE with the URL!"
echo "Press Ctrl+C to stop sharing at any time."
echo ""

ngrok http $PORT
