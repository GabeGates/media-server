const movieService = require('../src/services/movieService');
const favoritesService = require('../src/services/favoritesService');
const torrentService = require('../src/services/torrentService');

describe('MovieService', () => {
    test('should search for movies', async () => {
        const results = await movieService.searchMovies('batman');
        expect(Array.isArray(results)).toBe(true);
        // Note: This test might fail without a real API key
    });

    test('should handle empty search query', async () => {
        const results = await movieService.searchMovies('');
        expect(Array.isArray(results)).toBe(true);
        expect(results.length).toBe(0);
    });
});

describe('FavoritesService', () => {
    beforeEach(() => {
        // Use test data directory
        favoritesService.favoritesFile = './test-data/favorites.json';
        favoritesService.ensureDataDir();
    });

    test('should add a favorite movie', () => {
        const movie = {
            title: 'Test Movie',
            year: '2023',
            imdbID: 'tt1234567'
        };

        const result = favoritesService.addFavorite(movie);
        expect(result.title).toBe('Test Movie');
        expect(result.id).toBeDefined();
    });

    test('should get all favorites', () => {
        const movie = {
            title: 'Test Movie 2',
            year: '2023'
        };

        favoritesService.addFavorite(movie);
        const favorites = favoritesService.getFavorites();
        
        expect(Array.isArray(favorites)).toBe(true);
        expect(favorites.length).toBeGreaterThan(0);
    });

    test('should remove a favorite', () => {
        const movie = {
            title: 'Test Movie 3',
            year: '2023'
        };

        const added = favoritesService.addFavorite(movie);
        const removed = favoritesService.removeFavorite(added.id);
        
        expect(removed).toBe(true);
    });

    test('should check if movie is favorite', () => {
        const movie = {
            title: 'Test Movie 4',
            year: '2023'
        };

        favoritesService.addFavorite(movie);
        const isFav = favoritesService.isFavorite('Test Movie 4');
        
        expect(isFav).toBe(true);
    });
});

describe('TorrentService', () => {
    test('should search public content', async () => {
        const results = await torrentService.searchPublicContent('documentary');
        expect(Array.isArray(results)).toBe(true);
        // Results might be empty if Internet Archive is down
    });

    test('should format file sizes correctly', () => {
        expect(torrentService.formatSize(1024)).toBe('1 KB');
        expect(torrentService.formatSize(1048576)).toBe('1 MB');
        expect(torrentService.formatSize(0)).toBe('0 Bytes');
    });

    test('should track downloads', () => {
        const downloads = torrentService.getAllDownloads();
        expect(Array.isArray(downloads)).toBe(true);
    });
});
