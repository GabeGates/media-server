# Enhanced Family Media Server

A comprehensive local media server with movie search, torrent downloads, and favorites management.

## 🚀 Quick Start

1. Put your video files in the `media/` folder
2. Run `./start.sh`
3. Access from any device at the displayed URL

## ✨ Features

- **🎬 Video Streaming**: Stream your local videos with seeking support
- **🔍 Movie Search**: Search IMDB database for movie information
- **📥 Free Content**: Download public domain content via torrents
- **⭐ Favorites**: Save and manage your favorite movies
- **📊 Download Tracking**: Monitor torrent download progress
- **📱 Mobile Friendly**: Works great on phones, tablets, and smart TVs
- **🎯 Easy URLs**: Access via custom domain (m.local) or hostname

## 🛠 Installation

```bash
# Install dependencies
npm install

# Start the server
./start.sh

# Or manually
npm start
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch
```

## 📁 Project Structure

```
media-server/
├── media/                  # Your video files
├── public/                 # Static assets
│   ├── css/style.css      # Styling
│   └── js/                # Client-side scripts
├── src/
│   ├── routes/            # Express routes
│   │   ├── pages.js       # Page routes
│   │   └── api.js         # API endpoints
│   └── services/          # Business logic
│       ├── movieService.js    # IMDB integration
│       ├── torrentService.js  # Torrent handling
│       └── favoritesService.js # Favorites management
├── test/                  # Test files
├── data/                  # App data (favorites, etc.)
├── app.js                 # Main application
├── package.json           # Dependencies
└── README.md             # This file
```

## 🌐 API Endpoints

### Pages
- `GET /` - Home page with video list
- `GET /search` - Movie search page
- `GET /torrents` - Free content browser
- `GET /favorites` - Favorites management
- `GET /downloads` - Download status

### API
- `GET /api/search?q=query` - Search movies
- `GET /api/torrents?q=query` - Search public content
- `POST /api/favorites` - Add to favorites
- `GET /api/favorites` - Get favorites list
- `DELETE /api/favorites/:id` - Remove favorite
- `POST /api/download` - Start torrent download
- `GET /api/downloads` - Get download status

### Media
- `GET /video/:filename` - Stream video with range support

## 🔧 Configuration

### IMDB API Key
Get a free API key from [OMDB API](http://www.omdbapi.com/apikey.aspx) and set:
```bash
export OMDB_API_KEY=your_key_here
```

### Custom Domain
Edit `setup_domain.sh` to change the domain:
```bash
DOMAIN="your-domain.local"
```

## 🎯 How It Works

### Video Streaming
```javascript
// Handles HTTP range requests for efficient streaming
app.get('/video/:filename', (req, res) => {
  const range = req.headers.range;
  if (range) {
    // Send only requested portion (enables seeking)
    fs.createReadStream(filepath, { start, end }).pipe(res);
  }
});
```

### Dynamic UI with DataStar
```html
<!-- Search movies with live updates -->
<button data-star-get="/api/search" 
        data-star-vals='{"q": "#searchQuery"}' 
        data-star-target="#results">
  Search
</button>
```

### Torrent Integration
- Uses WebTorrent for downloading public domain content
- Searches Internet Archive for legal, free content
- Real-time progress tracking

## 🌍 Network Access

When you start the server, you'll see:
```
✅ Enhanced Family Media Server running!
🎯 Easy URL: http://m.local:8001
📱 Mac name: http://Gabriels-MacBook-Pro-2.local:8001
🌐 IP access: http://192.168.68.50:8001

🎬 Features:
  • Video streaming with seeking
  • IMDB movie search
  • Free content downloads
  • Favorites management
  • Download progress tracking

🔗 SHARE THIS: http://m.local:8001
```

## 🧪 Testing Coverage

- **Unit Tests**: Services and utilities
- **Integration Tests**: API endpoints
- **End-to-End Tests**: Complete user workflows
- **Error Handling**: Graceful failure scenarios

## 🚨 Troubleshooting

**Can't access from phone/TV:**
- Make sure devices are on same WiFi network
- Try the IP address URL if domain doesn't work
- Check firewall isn't blocking the port

**Movie search not working:**
- Get a free OMDB API key and set OMDB_API_KEY environment variable

**Downloads failing:**
- Check internet connection
- Ensure media/ directory is writable
- Some torrents may be slow or unavailable

## 💰 Cost: $0
- Uses your existing computer and network
- Free APIs for movie information
- Public domain content only
- No cloud services or monthly fees

## 🔒 Privacy & Legal
- Only downloads public domain content
- All data stored locally
- No tracking or analytics
- IMDB searches are anonymous
