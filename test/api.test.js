const request = require('supertest');

// Import app but don't start the server
const express = require('express');
const fs = require('fs');
const path = require('path');

// Create a test app without starting the server
const pageRoutes = require('../src/routes/pages');
const apiRoutes = require('../src/routes/api');

const app = express();
app.use(express.json());
app.use(express.static('public'));

const MEDIA_DIR = './media';
if (!fs.existsSync(MEDIA_DIR)) {
    fs.mkdirSync(MEDIA_DIR, { recursive: true });
}

app.use('/', pageRoutes);
app.use('/api', apiRoutes);

// Video streaming endpoint
app.get('/video/:filename', (req, res) => {
  const filename = req.params.filename;
  const filepath = path.join(MEDIA_DIR, filename);
  
  if (!fs.existsSync(filepath)) {
    return res.status(404).send('Video not found');
  }
  
  const stat = fs.statSync(filepath);
  const range = req.headers.range;
  
  if (range) {
    const parts = range.replace(/bytes=/, "").split("-");
    const start = parseInt(parts[0], 10);
    const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1;
    
    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${stat.size}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': end - start + 1,
      'Content-Type': 'video/mp4',
    });
    
    fs.createReadStream(filepath, { start, end }).pipe(res);
  } else {
    res.writeHead(200, {
      'Content-Length': stat.size,
      'Content-Type': 'video/mp4',
    });
    fs.createReadStream(filepath).pipe(res);
  }
});

describe('API Endpoints', () => {
    describe('GET /', () => {
        test('should return home page', async () => {
            const response = await request(app).get('/');
            expect(response.status).toBe(200);
            expect(response.text).toContain('Family Media Server');
        });
    });

    describe('GET /search', () => {
        test('should return search page', async () => {
            const response = await request(app).get('/search');
            expect(response.status).toBe(200);
            expect(response.text).toContain('Search IMDB');
        });
    });

    describe('GET /torrents', () => {
        test('should return torrents page', async () => {
            const response = await request(app).get('/torrents');
            expect(response.status).toBe(200);
            expect(response.text).toContain('Free Public Domain Content');
        });
    });

    describe('GET /favorites', () => {
        test('should return favorites page', async () => {
            const response = await request(app).get('/favorites');
            expect(response.status).toBe(200);
            expect(response.text).toContain('Your Favorites');
        });
    });

    describe('GET /downloads', () => {
        test('should return downloads page', async () => {
            const response = await request(app).get('/downloads');
            expect(response.status).toBe(200);
            expect(response.text).toContain('Download Status');
        });
    });

    describe('API Routes', () => {
        test('GET /api/search should handle empty query', async () => {
            const response = await request(app).get('/api/search');
            expect(response.status).toBe(200);
            expect(response.text).toContain('Please enter a search term');
        });

        test('POST /api/favorites should add favorite', async () => {
            const movie = {
                title: 'Test Movie',
                year: '2023',
                imdbID: 'tt1234567'
            };

            const response = await request(app)
                .post('/api/favorites')
                .send(movie);
            
            expect(response.status).toBe(200);
            expect(response.text).toContain('Added to favorites');
        });

        test('GET /api/favorites should return favorites', async () => {
            const response = await request(app).get('/api/favorites');
            expect(response.status).toBe(200);
        });

        test('GET /api/downloads should return downloads status', async () => {
            const response = await request(app).get('/api/downloads');
            expect(response.status).toBe(200);
        });
    });

    describe('Video Streaming', () => {
        test('should return 404 for non-existent video', async () => {
            const response = await request(app).get('/video/nonexistent.mp4');
            expect(response.status).toBe(404);
        });
    });
});
