const axios = require('axios');

class TorrentService {
    constructor() {
        this.client = null;
        this.downloads = new Map();
        this.initWebTorrent();
    }

    async initWebTorrent() {
        try {
            const WebTorrent = await import('webtorrent');
            this.client = new WebTorrent.default();
        } catch (error) {
            console.log('WebTorrent not available, torrent features disabled');
            this.client = null;
        }
    }

    async searchPublicContent(query = '') {
        try {
            // Search Internet Archive for public domain videos
            const response = await axios.get('https://archive.org/advancedsearch.php', {
                params: {
                    q: `collection:opensource_movies AND format:mp4 ${query}`,
                    fl: 'identifier,title,description,downloads,item_size',
                    sort: 'downloads desc',
                    rows: 20,
                    page: 1,
                    output: 'json'
                }
            });

            return response.data.response.docs.map(item => ({
                id: item.identifier,
                title: item.title || item.identifier,
                description: item.description || 'No description available',
                downloads: item.downloads || 0,
                size: this.formatSize(item.item_size || 0),
                magnetLink: `https://archive.org/download/${item.identifier}/${item.identifier}_archive.torrent`
            }));
        } catch (error) {
            console.error('Torrent search error:', error.message);
            return [];
        }
    }

    async startDownload(magnetUri, downloadPath = './media') {
        if (!this.client) {
            throw new Error('WebTorrent not available');
        }

        return new Promise((resolve, reject) => {
            const torrent = this.client.add(magnetUri, { path: downloadPath });
            
            torrent.on('ready', () => {
                console.log('Torrent ready:', torrent.name);
                this.downloads.set(torrent.infoHash, {
                    name: torrent.name,
                    progress: 0,
                    downloadSpeed: 0,
                    status: 'downloading'
                });
                resolve(torrent.infoHash);
            });

            torrent.on('download', () => {
                this.downloads.set(torrent.infoHash, {
                    name: torrent.name,
                    progress: Math.round(torrent.progress * 100),
                    downloadSpeed: torrent.downloadSpeed,
                    status: 'downloading'
                });
            });

            torrent.on('done', () => {
                console.log('Download complete:', torrent.name);
                this.downloads.set(torrent.infoHash, {
                    name: torrent.name,
                    progress: 100,
                    downloadSpeed: 0,
                    status: 'completed'
                });
            });

            torrent.on('error', (err) => {
                console.error('Torrent error:', err);
                reject(err);
            });
        });
    }

    getDownloadStatus(infoHash) {
        return this.downloads.get(infoHash) || null;
    }

    getAllDownloads() {
        return Array.from(this.downloads.values());
    }

    formatSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}

module.exports = new TorrentService();
