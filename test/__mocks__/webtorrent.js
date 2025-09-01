class MockTorrent {
    constructor() {
        this.name = 'Mock Torrent';
        this.infoHash = 'mock-hash';
        this.progress = 0;
        this.downloadSpeed = 0;
    }

    on(event, callback) {
        if (event === 'ready') {
            setTimeout(() => callback(), 100);
        }
    }
}

class MockWebTorrent {
    constructor() {
        this.torrents = [];
    }

    add(magnetUri, options) {
        const torrent = new MockTorrent();
        this.torrents.push(torrent);
        return torrent;
    }
}

module.exports = MockWebTorrent;
