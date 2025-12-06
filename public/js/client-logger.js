// Client-side logging system - FIXED VERSION
class ClientLogger {
    constructor() {
        this.logQueue = [];
        this.isOnline = navigator.onLine;
        this.setupNetworkHandlers();
        this.setupErrorHandlers();
    }

    setupErrorHandlers() {
        // Store original console methods FIRST
        this.originalError = console.error;
        this.originalWarn = console.warn;
        this.originalLog = console.log;

        // Capture JavaScript errors
        window.addEventListener('error', (event) => {
            this.sendLog('error', 'JavaScript Error', {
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
            this.sendLog('error', 'Unhandled Promise Rejection', {
                reason: event.reason?.message || event.reason,
                stack: event.reason?.stack,
                url: window.location.href,
                userAgent: navigator.userAgent
            });
        });

        // Override console.error WITHOUT recursion
        console.error = (...args) => {
            // Call original first
            this.originalError.apply(console, args);
            // Send to server directly (no this.logError to avoid recursion)
            this.sendLog('error', 'Console Error', {
                message: args.join(' '),
                url: window.location.href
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
            this.logQueue.push(logEntry);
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
                this.logQueue.unshift(logEntry);
                break;
            }
        }
    }

    // Safe logging methods that don't cause recursion
    logError(message, metadata = {}) {
        this.originalError(`[CLIENT ERROR] ${message}`, metadata);
        this.sendLog('error', message, metadata);
    }

    logWarning(message, metadata = {}) {
        this.originalWarn(`[CLIENT WARN] ${message}`, metadata);
        this.sendLog('warn', message, metadata);
    }

    logInfo(message, metadata = {}) {
        this.originalLog(`[CLIENT INFO] ${message}`, metadata);
        this.sendLog('info', message, metadata);
    }

    trackDataStar() {
        setTimeout(() => {
            const hasDataStarElements = document.querySelectorAll('[data-on-click], [data-signals], [data-text]').length > 0;
            
            if (hasDataStarElements) {
                this.logInfo('DataStar loaded and working');
            } else {
                this.logWarning('DataStar elements not found');
            }
        }, 1500);
    }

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

// Export for global use
window.clientLogger = clientLogger;
