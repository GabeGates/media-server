const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();

// Middleware to parse JSON requests
app.use(express.json());
app.use(express.static('public')); // Serve static files

// Home page - video list
app.get('/', (req, res) => {
  const files = fs.readdirSync('./media').filter(f => 
    /\.(mp4|mkv|avi|mov|webm)$/i.test(f)
  );
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <title>Family Media Server</title>
        <script src="https://unpkg.com/data-star@1.0.0/dist/data-star.js"></script>
    </head>
    <body>
        <nav>
            <a href="/">Videos</a> | 
            <a href="/search">Search Movies</a> | 
            <a href="/torrents">Free Content</a> |
            <a href="/favorites">Favorites</a>
        </nav>
        
        <h1>🎬 Family Videos</h1>
        ${files.map(f => `
          <div>
            <h3>${f}</h3>
            <video controls width="100%" style="max-width:800px">
              <source src="/video/${f}" type="video/mp4">
            </video>
            <button data-star-post="/api/favorites" 
                    data-star-vals='{"movie": "${f}"}'>
              Add to Favorites
            </button>
          </div>
        `).join('')}
    </body>
    </html>
  `;
  res.send(html);
});

// Search page
app.get('/search', (req, res) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <title>Search Movies</title>
        <script src="https://unpkg.com/data-star@1.0.0/dist/data-star.js"></script>
    </head>
    <body>
        <nav><a href="/">← Back to Videos</a></nav>
        
        <h1>🔍 Search IMDB</h1>
        <input type="text" id="searchQuery" placeholder="Enter movie name...">
        <button data-star-get="/api/search" 
                data-star-vals='{"q": "#searchQuery"}' 
                data-star-target="#results">
          Search
        </button>
        
        <div id="results"></div>
    </body>
    </html>
  `;
  res.send(html);
});

// Torrents page
app.get('/torrents', (req, res) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <title>Free Content</title>
        <script src="https://unpkg.com/data-star@1.0.0/dist/data-star.js"></script>
    </head>
    <body>
        <nav><a href="/">← Back to Videos</a></nav>
        
        <h1>📥 Free Public Domain Content</h1>
        <button data-star-get="/api/public-torrents" 
                data-star-target="#torrent-list">
          Load Available Content
        </button>
        
        <div id="torrent-list"></div>
    </body>
    </html>
  `;
  res.send(html);
});

// API Routes
app.get('/api/search', async (req, res) => {
  const query = req.query.q;
  // Call IMDB API here
  const results = await searchIMDB(query);
  
  const html = results.map(movie => `
    <div class="movie-result">
      <h3>${movie.title}</h3>
      <p>${movie.year}</p>
      <button data-star-post="/api/favorites" 
              data-star-vals='{"movie": "${movie.title}"}'>
        Add to Favorites
      </button>
    </div>
  `).join('');
  
  res.send(html);
});

app.get('/api/public-torrents', async (req, res) => {
  // Search Internet Archive or Academic Torrents
  const torrents = await getPublicTorrents();
  
  const html = torrents.map(torrent => `
    <div class="torrent-item">
      <h3>${torrent.name}</h3>
      <p>Size: ${torrent.size}</p>
      <button data-star-post="/api/download" 
              data-star-vals='{"magnet": "${torrent.magnet}"}'>
        Download
      </button>
    </div>
  `).join('');
  
  res.send(html);
});

app.post('/api/favorites', (req, res) => {
  const { movie } = req.body;
  // Save to favorites.json or database
  saveFavorite(movie);
  res.send('<div class="success">Added to favorites!</div>');
});

app.post('/api/download', (req, res) => {
  const { magnet } = req.body;
  // Start torrent download using a library like webtorrent
  startTorrentDownload(magnet);
  res.send('<div class="success">Download started!</div>');
});

// Video streaming (same as before)
app.get('/video/:filename', (req, res) => {
  // ... streaming logic
});

async function searchIMDB(query) {
  // Use OMDB API or similar
  // return fetch(`http://www.omdbapi.com/?s=${query}&apikey=YOUR_KEY`)
}

async function getPublicTorrents() {
  // Search Internet Archive API
  // return fetch('https://archive.org/advancedsearch.php?q=...')
}

app.listen(8001, '0.0.0.0', () => {
  console.log('Enhanced media server running!');
});
