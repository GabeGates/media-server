#!/bin/bash

LOCAL_IP=$(ifconfig | grep "inet " | grep -v 127.0.0.1 | grep -v "inet 169.254" | awk '{print $2}' | head -1)
DOMAIN="m.local"

echo "Setting up domain: $DOMAIN -> $LOCAL_IP"

# Remove any old media server entries
sudo sed -i '' '/family-media\.local/d' /etc/hosts 2>/dev/null
sudo sed -i '' '/m\.local/d' /etc/hosts 2>/dev/null

# Add new entry
echo "$LOCAL_IP $DOMAIN" | sudo tee -a /etc/hosts > /dev/null
echo "✅ Domain ready: $DOMAIN"

# Output the domain for other scripts to use
echo "$DOMAIN"
