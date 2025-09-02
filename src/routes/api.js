const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const movieService = require('../services/movieService');
const torrentService = require('../services/torrentService');
const favoritesService = require('../services/favoritesService');
const logger = require('../services/logger');

// Search movies
router.get('/search', async (req, res) => {
    try {
        const query = req.query.q;
        if (!query) {
            return res.send(`
                <div style="background: #fff3cd; color: #856404; padding: 10px; border-radius: 4px;">
                    ⚠️ Please enter a search term
                </div>
            `);
        }

        console.log('Searching for:', query);
        const movies = await movieService.searchMovies(query);
        console.log('Found movies:', movies.length);
        
        if (movies.length === 0) {
            return res.send(`
                <div style="background: #f8d7da; color: #721c24; padding: 10px; border-radius: 4px;">
                    ❌ No movies found for "${query}"<br>
                    <small>
                        • Check spelling<br>
                        • Try different keywords<br>
                        • Make sure OMDB_API_KEY is set<br>
                        • Current API key: ${process.env.OMDB_API_KEY ? '✅ Set' : '❌ Missing'}
                    </small>
                </div>
            `);
        }

        const html = `
            <div style="background: #d4edda; color: #155724; padding: 10px; border-radius: 4px; margin-bottom: 15px;">
                ✅ Found ${movies.length} movies for "${query}"
            </div>
        ` + movies.map(movie => `
            <div class="movie-result">
                <div style="display: flex; gap: 15px;">
                    ${movie.poster && movie.poster !== 'N/A' ? `<img src="${movie.poster}" alt="${movie.title}" style="width: 100px; height: 150px; object-fit: cover;">` : ''}
                    <div>
                        <h3>${movie.title}</h3>
                        <p><strong>Year:</strong> ${movie.year}</p>
                        <p><strong>IMDB ID:</strong> ${movie.imdbID}</p>
                        <button class="btn btn-success" 
                                data-star-post="/api/favorites" 
                                data-star-vals='{"title": "${movie.title}", "year": "${movie.year}", "imdbID": "${movie.imdbID}", "poster": "${movie.poster || ''}"}'
                                data-star-target="#error-display">
                            Add to Favorites
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
        
        res.send(html);
    } catch (error) {
        console.error('Search error:', error);
        res.send(`
            <div style="background: #f8d7da; color: #721c24; padding: 10px; border-radius: 4px;">
                ❌ Search failed: ${error.message}<br>
                <small>Check server logs for details</small>
            </div>
        `);
    }
});

// Search torrents
router.get('/torrents', async (req, res) => {
    try {
        const query = req.query.q || '';
        const torrents = await torrentService.searchPublicContent(query);
        
        if (torrents.length === 0) {
            return res.send('<div>No content found</div>');
        }

        const html = torrents.map(torrent => `
            <div class="torrent-item">
                <h3>${torrent.title}</h3>
                <p>${torrent.description.substring(0, 200)}...</p>
                <p><strong>Size:</strong> ${torrent.size} | <strong>Downloads:</strong> ${torrent.downloads}</p>
                <button class="btn" 
                        data-star-post="/api/download" 
                        data-star-vals='{"magnetUri": "${torrent.magnetLink}", "title": "${torrent.title}"}'>
                    Download
                </button>
            </div>
        `).join('');
        
        res.send(html);
    } catch (error) {
        console.error('Torrent search error:', error);
        res.send('<div>Error searching torrents</div>');
    }
});

// Add to favorites
router.post('/favorites', async (req, res) => {
    try {
        const movie = req.body;
        const favorite = favoritesService.addFavorite(movie);
        res.send('<div class="success">✅ Added to favorites!</div>');
    } catch (error) {
        console.error('Add favorite error:', error);
        res.send('<div>Error adding to favorites</div>');
    }
});

// Get favorites
router.get('/favorites', (req, res) => {
    try {
        const favorites = favoritesService.getFavorites();
        
        if (favorites.length === 0) {
            return res.send('<div>No favorites yet</div>');
        }

        const html = favorites.map(fav => `
            <div class="movie-result">
                <div style="display: flex; gap: 15px; align-items: center;">
                    ${fav.poster ? `<img src="${fav.poster}" alt="${fav.title}" style="width: 80px; height: 120px; object-fit: cover;">` : ''}
                    <div style="flex: 1;">
                        <h3>${fav.title}</h3>
                        ${fav.year ? `<p><strong>Year:</strong> ${fav.year}</p>` : ''}
                        <p><strong>Added:</strong> ${new Date(fav.addedAt).toLocaleDateString()}</p>
                    </div>
                    <button class="btn" style="background: #dc3545;" 
                            data-star-delete="/api/favorites/${fav.id}"
                            data-star-target="closest .movie-result">
                        Remove
                    </button>
                </div>
            </div>
        `).join('');
        
        res.send(html);
    } catch (error) {
        console.error('Get favorites error:', error);
        res.send('<div>Error loading favorites</div>');
    }
});

// Remove favorite
router.delete('/favorites/:id', (req, res) => {
    try {
        const success = favoritesService.removeFavorite(req.params.id);
        if (success) {
            res.send(''); // Empty response removes the element
        } else {
            res.send('<div>Error removing favorite</div>');
        }
    } catch (error) {
        console.error('Remove favorite error:', error);
        res.send('<div>Error removing favorite</div>');
    }
});

// Start download
router.post('/download', async (req, res) => {
    try {
        const { magnetUri, title } = req.body;
        const infoHash = await torrentService.startDownload(magnetUri);
        res.send(`<div class="success">✅ Started downloading: ${title}</div>`);
    } catch (error) {
        console.error('Download error:', error);
        res.send('<div>Error starting download</div>');
    }
});

// Get downloads status
router.get('/downloads', (req, res) => {
    try {
        const downloads = torrentService.getAllDownloads();
        
        if (downloads.length === 0) {
            return res.send('<div>No active downloads</div>');
        }

        const html = downloads.map(download => `
            <div class="torrent-item">
                <h3>${download.name}</h3>
                <div style="background: #f0f0f0; border-radius: 4px; padding: 10px; margin: 10px 0;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                        <span>Progress: ${download.progress}%</span>
                        <span>Status: ${download.status}</span>
                    </div>
                    <div style="background: #ddd; height: 20px; border-radius: 10px; overflow: hidden;">
                        <div style="background: #28a745; height: 100%; width: ${download.progress}%; transition: width 0.3s;"></div>
                    </div>
                    ${download.downloadSpeed > 0 ? `<div style="margin-top: 5px;">Speed: ${(download.downloadSpeed / 1024 / 1024).toFixed(2)} MB/s</div>` : ''}
                </div>
            </div>
        `).join('');
        
        res.send(html);
    } catch (error) {
        console.error('Downloads status error:', error);
        res.send('<div>Error loading downloads</div>');
    }
});

// Client-side logs endpoint
router.post('/client-logs', (req, res) => {
    try {
        const { timestamp, level, message, metadata } = req.body;
        
        // Log to server with CLIENT prefix
        const clientMessage = `[CLIENT] ${message}`;
        
        switch (level) {
            case 'error':
                logger.error(clientMessage, metadata);
                break;
            case 'warn':
                logger.warn(clientMessage, metadata);
                break;
            case 'info':
                logger.info(clientMessage, metadata);
                break;
            default:
                logger.debug(clientMessage, metadata);
        }
        
        res.status(200).json({ success: true });
    } catch (error) {
        logger.error('Failed to process client log', { 
            error: error.message,
            body: req.body 
        });
        res.status(500).json({ error: 'Failed to log' });
    }
});

// Get logs
router.get('/logs', (req, res) => {
    try {
        if (req.query.download === 'true') {
            // Download log file
            const logFile = logger.getLogFile();
            if (fs.existsSync(logFile)) {
                res.download(logFile);
            } else {
                res.status(404).send('No log file found');
            }
            return;
        }

        const logs = logger.getRecentLogs(100);
        
        if (logs.length === 0) {
            return res.send('<div style="color: #666;">No logs yet</div>');
        }

        // Format logs for display
        const html = logs.map(line => {
            let color = '#0f0'; // default green
            if (line.includes('ERROR:')) color = '#f00';
            else if (line.includes('WARN:')) color = '#ff0';
            else if (line.includes('INFO:')) color = '#0ff';
            
            return `<div style="color: ${color}; margin: 2px 0;">${line}</div>`;
        }).join('');
        
        res.send(html);
    } catch (error) {
        logger.error('Failed to get logs', { error: error.message });
        res.send('<div style="color: #f00;">Error loading logs</div>');
    }
});

// Clear logs
router.delete('/logs', (req, res) => {
    try {
        const logFile = logger.getLogFile();
        if (fs.existsSync(logFile)) {
            fs.writeFileSync(logFile, '');
            logger.info('Logs cleared by user');
        }
        res.send('<div style="color: #0ff;">Logs cleared</div>');
    } catch (error) {
        logger.error('Failed to clear logs', { error: error.message });
        res.send('<div style="color: #f00;">Error clearing logs</div>');
    }
});

module.exports = router;
