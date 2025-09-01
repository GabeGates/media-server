#!/usr/bin/env python3
import socket
import json

def find_available_port(start_port=8000):
    """Find the first available port starting from start_port"""
    for port in range(start_port, start_port + 100):
        try:
            with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
                s.bind(('', port))
                return port
        except OSError:
            continue
    raise Exception("No available ports found")

if __name__ == "__main__":
    port = find_available_port()
    
    # Save port to config file
    config = {"port": port}
    with open("server_config.json", "w") as f:
        json.dump(config, f)
    
    print(f"Available port found: {port}")
    print(f"Saved to server_config.json")
