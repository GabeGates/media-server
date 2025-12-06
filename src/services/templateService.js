class TemplateService {
    static renderPage(title, content, options = {}) {
        const { includeDataStar = true, includePolling = false } = options;
        
        return `
<!DOCTYPE html>
<html>
<head>
    <title>${title} - Family Media Server</title>
    <link rel="stylesheet" href="/css/style.css">
    <script>
        // Error isolation
        window.addEventListener('error', function(e) {
            if (e.filename && (e.filename.includes('passkey') || e.filename.includes('extension'))) {
                console.warn('Blocked external script error:', e.message);
                e.preventDefault();
                return false;
            }
        });
    </script>
    <script src="/js/client-logger.js"></script>
    ${includeDataStar ? '<script type="module" src="/js/datastar.js"></script>' : ''}
</head>
<body>
    ${this.getNavigation()}
    
    <div class="container">
        ${content}
    </div>
    
    ${includePolling ? this.getPollingScript() : ''}
    
    <script>
        // Simple DataStar test
        document.addEventListener('DOMContentLoaded', function() {
            setTimeout(() => {
                const datastarElements = document.querySelectorAll('[data-on-click], [data-signals]');
                console.log('DataStar elements found:', datastarElements.length);
                
                // Create visual indicator
                const indicator = document.createElement('div');
                indicator.style.cssText = 'position: fixed; top: 10px; right: 10px; padding: 5px 10px; border-radius: 4px; font-size: 12px; z-index: 9999; background: #ffc107; color: black;';
                indicator.textContent = 'Testing DataStar...';
                document.body.appendChild(indicator);
                
                // Test if DataStar processes a simple signal
                const testEl = document.createElement('div');
                testEl.setAttribute('data-signals', '{"loaded": true}');
                testEl.setAttribute('data-text', '$loaded ? "Working" : "Failed"');
                testEl.style.display = 'none';
                document.body.appendChild(testEl);
                
                setTimeout(() => {
                    if (testEl.textContent === 'Working') {
                        indicator.textContent = 'DataStar Working!';
                        indicator.style.background = '#28a745';
                        indicator.style.color = 'white';
                    } else {
                        indicator.textContent = 'DataStar Failed';
                        indicator.style.background = '#dc3545';
                        indicator.style.color = 'white';
                    }
                    testEl.remove();
                }, 1500);
            }, 1000);
        });
    </script>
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
