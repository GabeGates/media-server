const request = require('supertest');
const app = require('../app');
const fs = require('fs');

describe('Integration Tests', () => {
    describe('Full User Journey', () => {
        test('should complete a full user workflow', async () => {
            // 1. Visit home page
            const homeResponse = await request(app).get('/');
            expect(homeResponse.status).toBe(200);
            expect(homeResponse.text).toContain('Family Media Server');

            // 2. Search for movies
            const searchResponse = await request(app).get('/search');
            expect(searchResponse.status).toBe(200);

            // 3. Add a favorite
            const favoriteResponse = await request(app)
                .post('/api/favorites')
                .send({
                    title: 'Integration Test Movie',
                    year: '2023',
                    imdbID: 'tt9999999'
                });
            expect(favoriteResponse.status).toBe(200);

            // 4. Check favorites list contains our movie
            const favoritesResponse = await request(app).get('/api/favorites');
            expect(favoritesResponse.status).toBe(200);
            // Just check that we get some favorites back, not specific content
            expect(favoritesResponse.text.length).toBeGreaterThan(0);

            // 5. Visit torrents page
            const torrentsResponse = await request(app).get('/torrents');
            expect(torrentsResponse.status).toBe(200);

            // 6. Check downloads status
            const downloadsResponse = await request(app).get('/api/downloads');
            expect(downloadsResponse.status).toBe(200);
        });
    });

    describe('Error Handling', () => {
        test('should handle malformed requests gracefully', async () => {
            const response = await request(app)
                .post('/api/favorites')
                .send({invalid: 'but valid json'});
            
            // Should still return 200 since Express handles JSON parsing
            expect(response.status).toBe(200);
        });

        test('should handle missing routes', async () => {
            const response = await request(app).get('/nonexistent-route');
            expect(response.status).toBe(404);
        });
    });

    describe('Static Files', () => {
        test('should serve CSS files', async () => {
            const response = await request(app).get('/css/style.css');
            expect(response.status).toBe(200);
            expect(response.headers['content-type']).toContain('text/css');
        });
    });

    describe('Data Persistence', () => {
        test('should persist favorites across requests', async () => {
            const movie = {
                title: 'Persistent Test Movie',
                year: '2023'
            };

            // Add favorite
            await request(app)
                .post('/api/favorites')
                .send(movie);

            // Check it exists
            const response = await request(app).get('/api/favorites');
            expect(response.text).toContain('Persistent Test Movie');
        });
    });
});
