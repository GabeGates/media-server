const axios = require('axios');
const logger = require('./logger');

class MovieService {
    constructor() {
        // Using free OMDB API - get key at http://www.omdbapi.com/apikey.aspx
        this.apiKey = process.env.OMDB_API_KEY || 'demo'; // Replace with real key
        this.baseUrl = 'http://www.omdbapi.com/';
        
        if (!process.env.OMDB_API_KEY) {
            logger.warn('OMDB API key not set, using demo data');
        }
    }

    async searchMovies(query) {
        try {
            logger.debug(`Searching movies for: ${query}`);
            
            // If no real API key, return demo data
            if (!process.env.OMDB_API_KEY) {
                logger.info('Using demo movie data (no API key)');
                return this.getDemoMovies(query);
            }

            const response = await axios.get(this.baseUrl, {
                params: {
                    s: query,
                    apikey: this.apiKey,
                    type: 'movie'
                }
            });

            if (response.data.Response === 'True') {
                const movies = response.data.Search.map(movie => ({
                    title: movie.Title,
                    year: movie.Year,
                    imdbID: movie.imdbID,
                    poster: movie.Poster !== 'N/A' ? movie.Poster : null
                }));
                
                logger.info(`Found ${movies.length} movies for "${query}"`);
                return movies;
            }
            
            logger.warn(`No movies found for "${query}"`, { response: response.data });
            return [];
        } catch (error) {
            logger.error('Movie search failed', {
                query,
                error: error.message,
                status: error.response?.status,
                statusText: error.response?.statusText
            });
            
            // Return demo data on error
            return this.getDemoMovies(query);
        }
    }

    getDemoMovies(query) {
        // Return empty for empty queries to match expected behavior
        if (!query || query.trim() === '') {
            return [];
        }
        
        const demoMovies = [
            {
                title: `Demo: ${query} Movie 1`,
                year: '2023',
                imdbID: 'tt0000001',
                poster: null
            },
            {
                title: `Demo: ${query} Movie 2`,
                year: '2022',
                imdbID: 'tt0000002',
                poster: null
            },
            {
                title: `Demo: The ${query} Chronicles`,
                year: '2021',
                imdbID: 'tt0000003',
                poster: null
            }
        ];

        return demoMovies.filter(movie => 
            movie.title.toLowerCase().includes(query.toLowerCase())
        );
    }

    async getMovieDetails(imdbID) {
        try {
            if (!process.env.OMDB_API_KEY) {
                return {
                    title: 'Demo Movie',
                    year: '2023',
                    plot: 'This is a demo movie for testing purposes.',
                    rating: '8.5',
                    poster: null
                };
            }

            const response = await axios.get(this.baseUrl, {
                params: {
                    i: imdbID,
                    apikey: this.apiKey,
                    plot: 'short'
                }
            });

            if (response.data.Response === 'True') {
                return {
                    title: response.data.Title,
                    year: response.data.Year,
                    plot: response.data.Plot,
                    rating: response.data.imdbRating,
                    poster: response.data.Poster !== 'N/A' ? response.data.Poster : null
                };
            }
            return null;
        } catch (error) {
            console.error('Movie details error:', error.message);
            return null;
        }
    }
}

module.exports = new MovieService();
