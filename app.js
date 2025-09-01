const express = require('express');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const os = require('os');

// Import logger first
const logger = require('./src/services/logger');

// Import routes
const pageRoutes = require('./src/routes/pages');
const apiRoutes = require('./src/routes/api');

const app = express();

// Add request logging middleware
app.use(logger.requestLogger());

// Middleware
app.use(express.json());
app.use(express.static('public'));

// Read port from config file
let PORT = 8001; // fallback
try {
  const config = JSON.parse(fs.readFileSync('server_config.json', 'utf8'));
  PORT = config.port;
  logger.info(`Using port ${PORT} from config`);
} catch (err) {
  logger.warn('Using fallback port 8001', { error: err.message });
}

const MEDIA_DIR = './media';

// Ensure media directory exists
if (!fs.existsSync(MEDIA_DIR)) {
    fs.mkdirSync(MEDIA_DIR, { recursive: true });
    logger.info('Created media directory');
}

// Helper functions
function getLocalIP() {
  try {
    const result = execSync('ifconfig', { encoding: 'utf8' });
    const lines = result.split('\n');
    for (const line of lines) {
      if (line.includes('inet ') && !line.includes('127.0.0.1') && !line.includes('inet 169.254')) {
        const ip = line.trim().split(' ')[1];
        if (ip.startsWith('192.168') || ip.startsWith('10.') || ip.startsWith('172.')) {
          return ip;
        }
      }
    }
  } catch (err) {
    // ignore
  }
  return 'YOUR_IP';
}

function getCustomDomain() {
  try {
    const hosts = fs.readFileSync('/etc/hosts', 'utf8');
    const lines = hosts.split('\n');
    for (const line of lines) {
      if (line.includes('.local') && (line.includes('m.local') || line.includes('family-media.local'))) {
        const parts = line.trim().split(/\s+/);
        if (parts.length >= 2) {
          return parts[1]; // Return the domain name
        }
      }
    }
  } catch (err) {
    // ignore
  }
  return null;
}

// Routes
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

// Start server
const localIP = getLocalIP();
const hostname = os.hostname();
const customDomain = getCustomDomain();

app.listen(PORT, '0.0.0.0', () => {
  logger.info('Enhanced Family Media Server started', {
    port: PORT,
    customDomain: customDomain,
    hostname: hostname,
    localIP: localIP,
    mediaDir: path.resolve(MEDIA_DIR)
  });
  
  console.log('✅ Enhanced Family Media Server running!');
  if (customDomain) {
    console.log(`🎯 Easy URL: http://${customDomain}:${PORT}`);
  }
  console.log(`📱 Mac name: http://${hostname}:${PORT}`);
  console.log(`🌐 IP access: http://${localIP}:${PORT}`);
  console.log(`💻 Local: http://localhost:${PORT}`);
  console.log(`📁 Videos: ${path.resolve(MEDIA_DIR)}`);
  console.log(`📋 Logs: ${path.resolve('./logs')}`);
  console.log('');
  console.log('🎬 Features:');
  console.log('  • Video streaming with seeking');
  console.log('  • IMDB movie search');
  console.log('  • Free content downloads');
  console.log('  • Favorites management');
  console.log('  • Download progress tracking');
  console.log('');
  if (customDomain) {
    console.log(`🔗 SHARE THIS: http://${customDomain}:${PORT}`);
  } else {
    console.log(`🔗 SHARE THIS: http://${hostname}:${PORT}`);
  }
});

module.exports = app;
