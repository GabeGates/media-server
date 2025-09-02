// Client-side logging system
class ClientLogger {
    constructor() {
        this.setupErrorHandlers();
        this.logQueue = [];
        this.isOnline = navigator.onLine;
        this.setupNetworkHandlers();
    }

    setupErrorHandlers() {
        // Capture JavaScript errors
        window.addEventListener('error', (event) => {
            this.logError('JavaScript Error', {
                message: event.message,
                filename: event.filename,
                lineno: event.lineno,
                colno: event.colno,
                stack: event.error?.stack,
                url: window.location.href,
                userAgent: navigator.userAgent
            });
        });

        // Capture unhandled promise rejections
        window.addEventListener('unhandledrejection', (event) => {
            this.logError('Unhandled Promise Rejection', {
                reason: event.reason?.message || event.reason,
                stack: event.reason?.stack,
                url: window.location.href,
                userAgent: navigator.userAgent
            });
        });

        // Capture console errors (override console.error)
        const originalError = console.error;
        console.error = (...args) => {
            originalError.apply(console, args);
            this.logError('Console Error', {
                message: args.join(' '),
                url: window.location.href,
                stack: new Error().stack
            });
        };
    }

    setupNetworkHandlers() {
        window.addEventListener('online', () => {
            this.isOnline = true;
            this.flushQueue();
        });

        window.addEventListener('offline', () => {
            this.isOnline = false;
        });
    }

    async sendLog(level, message, metadata = {}) {
        const logEntry = {
            timestamp: new Date().toISOString(),
            level,
            message,
            metadata: {
                ...metadata,
                page: window.location.pathname,
                referrer: document.referrer,
                viewport: `${window.innerWidth}x${window.innerHeight}`,
                timestamp: Date.now()
            }
        };

        if (!this.isOnline) {
            this.logQueue.push(logEntry);
            return;
        }

        try {
            await fetch('/api/client-logs', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(logEntry)
            });
        } catch (error) {
            // If sending fails, queue it
            this.logQueue.push(logEntry);
            console.warn('Failed to send log to server:', error);
        }
    }

    async flushQueue() {
        while (this.logQueue.length > 0 && this.isOnline) {
            const logEntry = this.logQueue.shift();
            try {
                await fetch('/api/client-logs', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(logEntry)
                });
            } catch (error) {
                // Put it back in queue if it fails
                this.logQueue.unshift(logEntry);
                break;
            }
        }
    }

    logError(message, metadata = {}) {
        console.error(`[CLIENT ERROR] ${message}`, metadata);
        this.sendLog('error', message, metadata);
    }

    logWarning(message, metadata = {}) {
        console.warn(`[CLIENT WARN] ${message}`, metadata);
        this.sendLog('warn', message, metadata);
    }

    logInfo(message, metadata = {}) {
        console.log(`[CLIENT INFO] ${message}`, metadata);
        this.sendLog('info', message, metadata);
    }

    // Track user interactions
    trackClick(element, action) {
        this.logInfo('User Click', {
            action,
            element: element.tagName,
            id: element.id,
            className: element.className,
            text: element.textContent?.substring(0, 50)
        });
    }

    // Track DataStar events
    trackDataStar() {
        if (typeof window.DataStar !== 'undefined') {
            this.logInfo('DataStar loaded successfully');
        } else {
            this.logWarning('DataStar failed to load', {
                fallbackActive: typeof window.addFallbackHandlers === 'function'
            });
        }
    }

    // Track performance
    trackPageLoad() {
        window.addEventListener('load', () => {
            const perfData = performance.getEntriesByType('navigation')[0];
            this.logInfo('Page Load Performance', {
                loadTime: perfData.loadEventEnd - perfData.loadEventStart,
                domContentLoaded: perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart,
                totalTime: perfData.loadEventEnd - perfData.fetchStart
            });
        });
    }
}

// Initialize client logger
const clientLogger = new ClientLogger();

// Track page load performance
clientLogger.trackPageLoad();

// Check DataStar after DOM loads
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        clientLogger.trackDataStar();
    }, 1000);
});

// Track clicks on buttons with data-star attributes
document.addEventListener('click', (event) => {
    if (event.target.hasAttribute('data-star-get') || 
        event.target.hasAttribute('data-star-post')) {
        clientLogger.trackClick(event.target, 'DataStar Action');
    }
});

// Export for global use
window.clientLogger = clientLogger;
