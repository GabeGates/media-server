const express = require('express');
const fs = require('fs');
const path = require('path');
const logger = require('../services/logger');
const router = express.Router();

const MEDIA_DIR = './media';

// Home page - video list
router.get('/', (req, res) => {
    const files = fs.readdirSync(MEDIA_DIR).filter(f => 
        /\.(mp4|mkv|avi|mov|webm)$/i.test(f)
    );
    
    const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Family Media Server</title>
            <link rel="stylesheet" href="/css/style.css">
            <script src="https://unpkg.com/data-star@1.0.0/dist/data-star.js"></script>
            <script src="/js/fallback.js"></script>
        </head>
        <body>
            <nav>
                <a href="/">🎬 Videos</a>
                <a href="/search">🔍 Search Movies</a>
                <a href="/torrents">📥 Free Content</a>
                <a href="/favorites">⭐ Favorites</a>
                <a href="/downloads">📊 Downloads</a>
                <a href="/logs">📋 Logs</a>
            </nav>
            
            <div class="container">
                <h1>🎬 Family Videos</h1>
                
                <!-- Debug Info -->
                <div style="background: #f8f9fa; padding: 10px; margin: 10px 0; border-radius: 4px; font-size: 12px;">
                    <strong>🔧 Debug Info:</strong><br>
                    • DataStar loaded: <span id="datastar-status">❌ Not loaded</span><br>
                    • Videos found: ${files.length}<br>
                    • Click buttons to test functionality
                </div>
                
                <!-- Error Display -->
                <div id="error-display" style="background: #f8d7da; color: #721c24; padding: 10px; margin: 10px 0; border-radius: 4px; display: none;">
                </div>
                
                ${files.length === 0 ? 
                    '<p>No videos found. Add some to the media/ folder or download from the Free Content section!</p>' : 
                    files.map(f => `
                        <div class="video-item">
                            <h3>${f}</h3>
                            <video controls width="100%" style="max-width:800px">
                                <source src="/video/${f}" type="video/mp4">
                                Your browser does not support the video tag.
                            </video>
                            <div style="margin-top: 10px;">
                                <button class="btn btn-success" 
                                        data-star-post="/api/favorites" 
                                        data-star-vals='{"title": "${f}", "type": "local"}'
                                        data-star-target="#error-display"
                                        onclick="showDebug('Clicked Add to Favorites for ${f}')">
                                    Add to Favorites
                                </button>
                            </div>
                        </div>
                    `).join('')
                }
            </div>
            
            <script>
                // Debug functions
                function showDebug(message) {
                    console.log('Debug:', message);
                    const errorDiv = document.getElementById('error-display');
                    errorDiv.style.display = 'block';
                    errorDiv.innerHTML = '🔧 Debug: ' + message;
                }
                
                // Check if DataStar is loaded
                document.addEventListener('DOMContentLoaded', function() {
                    const statusEl = document.getElementById('datastar-status');
                    if (typeof window.DataStar !== 'undefined') {
                        statusEl.textContent = '✅ Loaded';
                        statusEl.style.color = 'green';
                    } else {
                        statusEl.textContent = '❌ Failed to load';
                        statusEl.style.color = 'red';
                        document.getElementById('error-display').style.display = 'block';
                        document.getElementById('error-display').innerHTML = '❌ DataStar failed to load. Check internet connection.';
                    }
                });
                
                // Global error handler
                window.addEventListener('error', function(e) {
                    const errorDiv = document.getElementById('error-display');
                    errorDiv.style.display = 'block';
                    errorDiv.innerHTML = '❌ JavaScript Error: ' + e.message;
                });
            </script>
        </body>
        </html>
    `;
    res.send(html);
});

// Search page
router.get('/search', (req, res) => {
    const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Search Movies - Family Media Server</title>
            <link rel="stylesheet" href="/css/style.css">
            <script src="https://unpkg.com/data-star@1.0.0/dist/data-star.js"></script>
            <script src="/js/fallback.js"></script>
        </head>
        <body>
            <nav>
                <a href="/">🎬 Videos</a>
                <a href="/search">🔍 Search Movies</a>
                <a href="/torrents">📥 Free Content</a>
                <a href="/favorites">⭐ Favorites</a>
                <a href="/downloads">📊 Downloads</a>
                <a href="/logs">📋 Logs</a>
            </nav>
            
            <div class="container">
                <h1>🔍 Search IMDB Movies</h1>
                
                <!-- Debug Info -->
                <div style="background: #f8f9fa; padding: 10px; margin: 10px 0; border-radius: 4px; font-size: 12px;">
                    <strong>🔧 How it works:</strong><br>
                    • Enter movie name and click Search<br>
                    • Uses OMDB API (requires free API key)<br>
                    • Set OMDB_API_KEY environment variable<br>
                    • DataStar handles dynamic updates
                </div>
                
                <!-- Error Display -->
                <div id="error-display" style="background: #f8d7da; color: #721c24; padding: 10px; margin: 10px 0; border-radius: 4px; display: none;">
                </div>
                
                <div class="search-box">
                    <input type="text" id="searchQuery" placeholder="Enter movie name (e.g. 'batman')..." value="batman" />
                    <button class="btn" 
                            data-star-get="/api/search" 
                            data-star-vals='{"q": "#searchQuery"}' 
                            data-star-target="#results"
                            onclick="showDebug('Searching for: ' + document.getElementById('searchQuery').value)">
                        Search Movies
                    </button>
                    <button class="btn" onclick="testAPI()" style="background: #6c757d;">
                        Test API Direct
                    </button>
                </div>
                
                <div id="results">
                    <div style="color: #666; padding: 20px;">
                        Click "Search Movies" to find movies, or "Test API Direct" to test the API endpoint.
                    </div>
                </div>
            </div>
            
            <script>
                function showDebug(message) {
                    console.log('Debug:', message);
                    const errorDiv = document.getElementById('error-display');
                    errorDiv.style.display = 'block';
                    errorDiv.innerHTML = '🔧 Debug: ' + message;
                }
                
                async function testAPI() {
                    try {
                        showDebug('Testing API directly...');
                        const response = await fetch('/api/search?q=batman');
                        const text = await response.text();
                        document.getElementById('results').innerHTML = '<h3>Direct API Test Result:</h3>' + text;
                    } catch (error) {
                        showDebug('API Error: ' + error.message);
                    }
                }
                
                // Check DataStar
                document.addEventListener('DOMContentLoaded', function() {
                    if (typeof window.DataStar === 'undefined') {
                        document.getElementById('error-display').style.display = 'block';
                        document.getElementById('error-display').innerHTML = '❌ DataStar not loaded. Using fallback buttons.';
                    }
                });
            </script>
        </body>
        </html>
    `;
    res.send(html);
});

// Torrents page
router.get('/torrents', (req, res) => {
    const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Free Content - Family Media Server</title>
            <link rel="stylesheet" href="/css/style.css">
            <script src="https://unpkg.com/data-star@1.0.0/dist/data-star.js"></script>
        </head>
        <body>
            <nav>
                <a href="/">🎬 Videos</a>
                <a href="/search">🔍 Search Movies</a>
                <a href="/torrents">📥 Free Content</a>
                <a href="/favorites">⭐ Favorites</a>
                <a href="/downloads">📊 Downloads</a>
                <a href="/logs">📋 Logs</a>
            </nav>
            
            <div class="container">
                <h1>📥 Free Public Domain Content</h1>
                <p>Browse and download free, legal content from Internet Archive</p>
                
                <div class="search-box">
                    <input type="text" id="torrentQuery" placeholder="Search free content..." />
                    <button class="btn" 
                            data-star-get="/api/torrents" 
                            data-star-vals='{"q": "#torrentQuery"}' 
                            data-star-target="#torrent-list">
                        Search
                    </button>
                </div>
                
                <button class="btn" 
                        data-star-get="/api/torrents" 
                        data-star-target="#torrent-list">
                    Load Popular Content
                </button>
                
                <div id="torrent-list"></div>
            </div>
        </body>
        </html>
    `;
    res.send(html);
});

// Favorites page
router.get('/favorites', (req, res) => {
    const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Favorites - Family Media Server</title>
            <link rel="stylesheet" href="/css/style.css">
            <script src="https://unpkg.com/data-star@1.0.0/dist/data-star.js"></script>
        </head>
        <body>
            <nav>
                <a href="/">🎬 Videos</a>
                <a href="/search">🔍 Search Movies</a>
                <a href="/torrents">📥 Free Content</a>
                <a href="/favorites">⭐ Favorites</a>
                <a href="/downloads">📊 Downloads</a>
                <a href="/logs">📋 Logs</a>
            </nav>
            
            <div class="container">
                <h1>⭐ Your Favorites</h1>
                
                <div id="favorites-list" 
                     data-star-load="/api/favorites">
                    <div class="loading">Loading favorites...</div>
                </div>
            </div>
        </body>
        </html>
    `;
    res.send(html);
});

// Downloads page
router.get('/downloads', (req, res) => {
    const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Downloads - Family Media Server</title>
            <link rel="stylesheet" href="/css/style.css">
            <script src="https://unpkg.com/data-star@1.0.0/dist/data-star.js"></script>
        </head>
        <body>
            <nav>
                <a href="/">🎬 Videos</a>
                <a href="/search">🔍 Search Movies</a>
                <a href="/torrents">📥 Free Content</a>
                <a href="/favorites">⭐ Favorites</a>
                <a href="/downloads">📊 Downloads</a>
                <a href="/logs">📋 Logs</a>
            </nav>
            
            <div class="container">
                <h1>📊 Download Status</h1>
                
                <div id="downloads-list" 
                     data-star-load="/api/downloads"
                     data-star-poll="2000">
                    <div class="loading">Loading downloads...</div>
                </div>
            </div>
        </body>
        </html>
    `;
    res.send(html);
});

// Logs page
router.get('/logs', (req, res) => {
    const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Server Logs - Family Media Server</title>
            <link rel="stylesheet" href="/css/style.css">
            <script src="/js/fallback.js"></script>
        </head>
        <body>
            <nav>
                <a href="/">🎬 Videos</a>
                <a href="/search">🔍 Search Movies</a>
                <a href="/torrents">📥 Free Content</a>
                <a href="/favorites">⭐ Favorites</a>
                <a href="/downloads">📊 Downloads</a>
                <a href="/logs">📋 Logs</a>
                <a href="/logs">📋 Logs</a>
            </nav>
            
            <div class="container">
                <h1>📋 Server Logs</h1>
                
                <div style="background: #f8f9fa; padding: 10px; margin: 10px 0; border-radius: 4px; font-size: 12px;">
                    <strong>🔧 Log Info:</strong><br>
                    • Logs are stored in ./logs/ directory<br>
                    • Files are rotated daily<br>
                    • Captures errors, warnings, and requests<br>
                    • Auto-refreshes every 5 seconds
                </div>
                
                <div style="margin: 20px 0;">
                    <button class="btn" onclick="refreshLogs()">🔄 Refresh Now</button>
                    <button class="btn" onclick="clearLogs()" style="background: #dc3545;">🗑️ Clear Logs</button>
                    <button class="btn" onclick="downloadLogs()" style="background: #6c757d;">💾 Download</button>
                </div>
                
                <div id="logs-container" 
                     data-star-load="/api/logs"
                     data-star-poll="5000"
                     style="background: #000; color: #0f0; padding: 15px; border-radius: 4px; font-family: monospace; font-size: 12px; height: 500px; overflow-y: auto;">
                    Loading logs...
                </div>
            </div>
            
            <script>
                function refreshLogs() {
                    fetch('/api/logs')
                        .then(r => r.text())
                        .then(html => {
                            document.getElementById('logs-container').innerHTML = html;
                        });
                }
                
                function clearLogs() {
                    if (confirm('Clear all logs?')) {
                        fetch('/api/logs', { method: 'DELETE' })
                            .then(() => refreshLogs());
                    }
                }
                
                function downloadLogs() {
                    window.open('/api/logs?download=true');
                }
            </script>
        </body>
        </html>
    `;
    res.send(html);
});

module.exports = router;
