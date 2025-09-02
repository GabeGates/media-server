class TemplateService {
    static renderPage(title, content, options = {}) {
        const { includeDataStar = true, includePolling = false } = options;
        
        return `
<!DOCTYPE html>
<html>
<head>
    <title>${title} - Family Media Server</title>
    <link rel="stylesheet" href="/css/style.css">
    <script src="/js/client-logger.js"></script>
    ${includeDataStar ? '<script type="module" src="https://cdn.jsdelivr.net/gh/starfederation/datastar@main/bundles/datastar.js"></script>' : ''}
    <script src="/js/fallback.js"></script>
</head>
<body>
    ${this.getNavigation()}
    
    <div class="container">
        ${content}
    </div>
    
    ${includePolling ? this.getPollingScript() : ''}
</body>
</html>
        `.trim();
    }

    static getNavigation() {
        return `
<nav>
    <a href="/">🎬 Videos</a>
    <a href="/search">🔍 Search Movies</a>
    <a href="/torrents">📥 Free Content</a>
    <a href="/favorites">⭐ Favorites</a>
    <a href="/downloads">📊 Downloads</a>
    <a href="/logs">📋 Logs</a>
</nav>
        `.trim();
    }

    static getDebugInfo(message) {
        return `
<div style="background: #f8f9fa; padding: 10px; margin: 10px 0; border-radius: 4px; font-size: 12px;">
    <strong>🔧 Debug Info:</strong><br>
    ${message}
</div>
        `.trim();
    }

    static getErrorDisplay() {
        return `
<div id="error-display" style="background: #f8d7da; color: #721c24; padding: 10px; margin: 10px 0; border-radius: 4px; display: none;">
</div>
        `.trim();
    }

    static getPollingScript() {
        return `
<script>
// Auto-refresh functionality
function startPolling(selector, url, interval = 5000) {
    setInterval(() => {
        fetch(url)
            .then(r => r.text())
            .then(html => {
                const el = document.querySelector(selector);
                if (el) el.innerHTML = html;
            })
            .catch(err => {
                if (window.clientLogger) {
                    window.clientLogger.logError('Polling failed', { url, error: err.message });
                }
            });
    }, interval);
}
</script>
        `.trim();
    }
}

module.exports = TemplateService;
