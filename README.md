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
- **📋 Real-time Logging**: Client and server-side error tracking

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

### Unit Tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run with coverage
npm test -- --coverage
```

### Integration Tests
```bash
# Run comprehensive integration tests
./test_integration.sh
```

### Manual Testing
The server includes several test pages for debugging DataStar functionality:

- **Integration Test**: `http://localhost:8001/integration-test.html`
  - Tests DataStar signals, API calls, and form submissions
  - Automated test runner with pass/fail results
  
- **Clean Test**: `http://localhost:8001/clean-test.html`
  - Minimal test environment without external interference
  - Tests counter functionality and API integration
  
- **Local Test**: `http://localhost:8001/local-test.html`
  - Uses locally downloaded DataStar (no CDN dependency)
  - Detailed debug information and step-by-step testing

**Note**: Test files are automatically excluded from git commits via `.gitignore`

### Test Coverage
- **Unit Tests**: Services and utilities (24 tests)
- **Integration Tests**: API endpoints and full workflows
- **Browser Tests**: DataStar functionality and client-side logging
- **Error Handling**: Graceful failure scenarios

### Logging & Debugging
- **Server Logs**: View at `http://localhost:8001/logs`
- **Client Logging**: Automatic error capture and reporting
- **Real-time Monitoring**: Auto-refreshing log viewer
- **Error Context**: Full stack traces and metadata

## 📁 Project Structure

```
media-server/
├── media/                  # Your video files
├── public/                 # Static assets
│   ├── css/style.css      # Styling
│   └── js/                # Client-side scripts
│       ├── client-logger.js   # Error tracking
│       └── datastar.js        # DataStar framework (local)
├── src/
│   ├── routes/            # Express routes
│   │   ├── pages.js       # Page routes
│   │   └── api.js         # API endpoints
│   └── services/          # Business logic
│       ├── movieService.js    # IMDB integration
│       ├── torrentService.js  # Torrent handling
│       ├── favoritesService.js # Favorites management
│       ├── logger.js          # Server-side logging
│       └── templateService.js # HTML templating
├── test/                  # Test files
├── logs/                  # Application logs
├── data/                  # App data (favorites, etc.)
├── app.js                 # Main application
├── package.json           # Dependencies
├── test_integration.sh    # Integration test script
└── README.md             # This file
```

## 🌐 API Endpoints

### Pages
- `GET /` - Home page with video list
- `GET /search` - Movie search page
- `GET /torrents` - Free content browser
- `GET /favorites` - Favorites management
- `GET /downloads` - Download status
- `GET /logs` - Real-time log viewer

### API
- `GET /api/search?q=query` - Search movies
- `GET /api/torrents?q=query` - Search public content
- `POST /api/favorites` - Add to favorites
- `GET /api/favorites` - Get favorites list
- `DELETE /api/favorites/:id` - Remove favorite
- `POST /api/download` - Start torrent download
- `GET /api/downloads` - Get download status
- `POST /api/client-logs` - Client error reporting
- `GET /api/logs` - Server logs (HTML format)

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

### DataStar Integration
The app uses [DataStar](https://data-star.dev) for reactive frontend functionality:

```html
<!-- Search movies with live updates -->
<button data-on-click="@get('/api/search?q=' + searchQuery.value)" 
        data-target="#results">
  Search
</button>

<!-- Add to favorites -->
<button data-on-click="@post('/api/favorites', {title: 'Movie Title'})">
  Add to Favorites
</button>

<!-- Reactive counter -->
<div data-signals="{count: 0}">
  Count: <span data-text="$count"></span>
  <button data-on-click="$count++">Increment</button>
</div>
```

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

### Client-Side Logging
Automatic error capture and reporting:
- JavaScript errors and unhandled promises
- Console errors with stack traces
- Performance metrics and user interactions
- Offline queueing with auto-retry

## 🌍 Network Access

When you start the server, you'll see:
```
✅ Enhanced Family Media Server running!
🎯 Easy URL: http://m.local:8001
📱 Mac name: http://Gabriels-MacBook-Pro-2.local:8001
🌐 IP access: http://192.168.68.50:8001
📋 Logs: /Users/user/media-server/logs

🎬 Features:
  • Video streaming with seeking
  • IMDB movie search
  • Free content downloads
  • Favorites management
  • Download progress tracking

🔗 SHARE THIS: http://m.local:8001
```

## 🚨 Troubleshooting

**Can't access from phone/TV:**
- Make sure devices are on same WiFi network
- Try the IP address URL if domain doesn't work
- Check firewall isn't blocking the port

**Movie search not working:**
- Get a free OMDB API key and set OMDB_API_KEY environment variable
- Check logs at `/logs` for detailed error information

**Downloads failing:**
- Check internet connection
- Ensure media/ directory is writable
- Some torrents may be slow or unavailable

**DataStar not working:**
- Check browser console for JavaScript errors
- Visit `/integration-test.html` for diagnostic tests
- Try incognito mode to disable browser extensions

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
- Client logs contain no personal information
