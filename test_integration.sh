#!/bin/bash

echo "🧪 Running Full Integration Tests..."
echo ""

# Set up test environment
export OMDB_API_KEY="demo"  # Use demo key for testing
echo '{"port": 8004}' > server_config.json

# Start server
node app.js &
SERVER_PID=$!
sleep 3

echo "1. 🏠 Testing Home Page..."
HOME_RESPONSE=$(curl -s http://localhost:8004/)
if echo "$HOME_RESPONSE" | grep -q "Family Media Server"; then
    echo "   ✅ Home page loads"
else
    echo "   ❌ Home page failed"
fi

echo ""
echo "2. 🔍 Testing Search Page..."
SEARCH_PAGE=$(curl -s http://localhost:8004/search)
if echo "$SEARCH_PAGE" | grep -q "Search IMDB"; then
    echo "   ✅ Search page loads"
else
    echo "   ❌ Search page failed"
fi

echo ""
echo "3. 🎬 Testing Movie Search API..."
SEARCH_RESULT=$(curl -s "http://localhost:8004/api/search?q=batman")
echo "   Search result: $(echo "$SEARCH_RESULT" | head -100)"

echo ""
echo "4. ⭐ Testing Favorites API..."
FAV_RESULT=$(curl -s -X POST -H "Content-Type: application/json" -d '{"title":"Test Movie","year":"2023"}' http://localhost:8004/api/favorites)
echo "   Add favorite result: $FAV_RESULT"

GET_FAV_RESULT=$(curl -s http://localhost:8004/api/favorites)
if echo "$GET_FAV_RESULT" | grep -q "Test Movie"; then
    echo "   ✅ Favorites working"
else
    echo "   ❌ Favorites not working"
fi

echo ""
echo "5. 📥 Testing Torrents API..."
TORRENT_RESULT=$(curl -s "http://localhost:8004/api/torrents?q=documentary")
echo "   Torrent search result: $(echo "$TORRENT_RESULT" | head -100)"

echo ""
echo "6. 📊 Testing Downloads API..."
DOWNLOAD_RESULT=$(curl -s http://localhost:8004/api/downloads)
echo "   Downloads result: $DOWNLOAD_RESULT"

echo ""
echo "7. 🎥 Testing Video Streaming..."
VIDEO_RESULT=$(curl -I http://localhost:8004/video/test-video.mp4 2>/dev/null | head -3)
echo "   Video streaming: $VIDEO_RESULT"

echo ""
echo "8. 🎨 Testing Static Files..."
CSS_RESULT=$(curl -I http://localhost:8004/css/style.css 2>/dev/null | head -1)
echo "   CSS file: $CSS_RESULT"

# Cleanup
kill $SERVER_PID 2>/dev/null
echo ""
echo "🏁 Integration tests complete!"
