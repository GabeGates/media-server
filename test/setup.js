const fs = require('fs');
const path = require('path');

// Create test directories
const testDirs = ['./test-media', './test-data'];
testDirs.forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

// Create test video file
const testVideoPath = './test-media/test.mp4';
if (!fs.existsSync(testVideoPath)) {
    // Create a minimal MP4 file for testing
    fs.writeFileSync(testVideoPath, Buffer.from('fake video content'));
}

// Use random port for tests to avoid conflicts
const testPort = Math.floor(Math.random() * 1000) + 9000;
const testConfig = { port: testPort };
fs.writeFileSync('./server_config.json', JSON.stringify(testConfig));

// Mock console methods to reduce noise in tests
const originalConsole = {
    error: console.error,
    log: console.log
};

beforeAll(() => {
    console.error = jest.fn();
    console.log = jest.fn();
});

afterAll(() => {
    console.error = originalConsole.error;
    console.log = originalConsole.log;
    
    // Clean up test files
    testDirs.forEach(dir => {
        if (fs.existsSync(dir)) {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });
    
    // Restore original config
    const originalConfig = { port: 8001 };
    fs.writeFileSync('./server_config.json', JSON.stringify(originalConfig));
});
