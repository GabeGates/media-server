const fs = require('fs');
const path = require('path');

class FavoritesService {
    constructor() {
        this.favoritesFile = path.join(__dirname, '../../data/favorites.json');
        this.ensureDataDir();
    }

    ensureDataDir() {
        const dataDir = path.dirname(this.favoritesFile);
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
        }
        if (!fs.existsSync(this.favoritesFile)) {
            fs.writeFileSync(this.favoritesFile, JSON.stringify([]));
        }
    }

    getFavorites() {
        try {
            const data = fs.readFileSync(this.favoritesFile, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            console.error('Error reading favorites:', error);
            return [];
        }
    }

    addFavorite(movie) {
        try {
            const favorites = this.getFavorites();
            const exists = favorites.find(fav => fav.title === movie.title);
            
            if (!exists) {
                const newFavorite = {
                    id: Date.now().toString(),
                    title: movie.title,
                    year: movie.year || '',
                    imdbID: movie.imdbID || '',
                    poster: movie.poster || null,
                    addedAt: new Date().toISOString()
                };
                
                favorites.push(newFavorite);
                fs.writeFileSync(this.favoritesFile, JSON.stringify(favorites, null, 2));
                return newFavorite;
            }
            return exists;
        } catch (error) {
            console.error('Error adding favorite:', error);
            throw error;
        }
    }

    removeFavorite(id) {
        try {
            const favorites = this.getFavorites();
            const filtered = favorites.filter(fav => fav.id !== id);
            fs.writeFileSync(this.favoritesFile, JSON.stringify(filtered, null, 2));
            return true;
        } catch (error) {
            console.error('Error removing favorite:', error);
            return false;
        }
    }

    isFavorite(title) {
        const favorites = this.getFavorites();
        return favorites.some(fav => fav.title === title);
    }
}

module.exports = new FavoritesService();
