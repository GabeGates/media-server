const fs = require('fs');
const path = require('path');

class Logger {
    constructor() {
        this.logDir = './logs';
        this.ensureLogDir();
        this.setupConsoleCapture();
    }

    ensureLogDir() {
        if (!fs.existsSync(this.logDir)) {
            fs.mkdirSync(this.logDir, { recursive: true });
        }
    }

    getLogFile(type = 'app') {
        const date = new Date().toISOString().split('T')[0];
        return path.join(this.logDir, `${type}-${date}.log`);
    }

    formatMessage(level, message, meta = {}) {
        const timestamp = new Date().toISOString();
        const metaStr = Object.keys(meta).length > 0 ? ` | ${JSON.stringify(meta)}` : '';
        return `[${timestamp}] ${level.toUpperCase()}: ${message}${metaStr}\n`;
    }

    writeToFile(level, message, meta = {}) {
        const logFile = this.getLogFile();
        const formatted = this.formatMessage(level, message, meta);
        
        try {
            fs.appendFileSync(logFile, formatted);
        } catch (err) {
            console.error('Failed to write to log file:', err);
        }
    }

    info(message, meta = {}) {
        console.log(message);
        this.writeToFile('info', message, meta);
    }

    warn(message, meta = {}) {
        console.warn(message);
        this.writeToFile('warn', message, meta);
    }

    error(message, meta = {}) {
        console.error(message);
        this.writeToFile('error', message, meta);
    }

    debug(message, meta = {}) {
        if (process.env.NODE_ENV === 'development') {
            console.log(`DEBUG: ${message}`);
        }
        this.writeToFile('debug', message, meta);
    }

    setupConsoleCapture() {
        // Capture uncaught exceptions
        process.on('uncaughtException', (error) => {
            this.error('Uncaught Exception', {
                message: error.message,
                stack: error.stack,
                name: error.name
            });
            process.exit(1);
        });

        // Capture unhandled promise rejections
        process.on('unhandledRejection', (reason, promise) => {
            this.error('Unhandled Promise Rejection', {
                reason: reason?.message || reason,
                stack: reason?.stack
            });
        });

        // Capture warnings
        process.on('warning', (warning) => {
            this.warn('Node.js Warning', {
                name: warning.name,
                message: warning.message,
                stack: warning.stack
            });
        });
    }

    // Express middleware for request logging
    requestLogger() {
        return (req, res, next) => {
            const start = Date.now();
            
            res.on('finish', () => {
                const duration = Date.now() - start;
                const level = res.statusCode >= 400 ? 'error' : 'info';
                
                this[level](`${req.method} ${req.url}`, {
                    status: res.statusCode,
                    duration: `${duration}ms`,
                    ip: req.ip,
                    userAgent: req.get('User-Agent')
                });
            });
            
            next();
        };
    }

    // Get recent logs for display
    getRecentLogs(lines = 50) {
        try {
            const logFile = this.getLogFile();
            if (!fs.existsSync(logFile)) {
                return [];
            }
            
            const content = fs.readFileSync(logFile, 'utf8');
            const allLines = content.trim().split('\n');
            return allLines.slice(-lines);
        } catch (err) {
            return [`Error reading logs: ${err.message}`];
        }
    }
}

module.exports = new Logger();
