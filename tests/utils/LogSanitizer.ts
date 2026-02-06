import { Logger } from 'winston';

/**
 * Sanitizes sensitive information from log messages
 * 
 * Usage:
 * ```typescript
 * const message = "User logged in with password=secret123";
 * const safe = LogSanitizer.sanitize(message);
 * // Output: "User logged in with password=***"
 * ```
 */
export class LogSanitizer {
    private static readonly SENSITIVE_PATTERNS = [
        // Passwords
        { pattern: /password[=:]\s*["']?([^"'\s]+)["']?/gi, replacement: 'password=***' },
        { pattern: /pwd[=:]\s*["']?([^"'\s]+)["']?/gi, replacement: 'pwd=***' },

        // Tokens & Keys
        { pattern: /token[=:]\s*["']?([^"'\s]+)["']?/gi, replacement: 'token=***' },
        { pattern: /api[_-]?key[=:]\s*["']?([^"'\s]+)["']?/gi, replacement: 'api_key=***' },
        { pattern: /bearer\s+([a-zA-Z0-9._-]+)/gi, replacement: 'Bearer ***' },

        // Secrets
        { pattern: /secret[=:]\s*["']?([^"'\s]+)["']?/gi, replacement: 'secret=***' },
        { pattern: /authorization[=:]\s*["']?([^"'\s]+)["']?/gi, replacement: 'authorization=***' },

        // Credit Cards (basic pattern)
        { pattern: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, replacement: '****-****-****-****' },

        // Email addresses (partial masking)
        { pattern: /([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g, replacement: '***@$2' },

        // SSN/Tax IDs
        { pattern: /\b\d{3}-\d{2}-\d{4}\b/g, replacement: '***-**-****' }
    ];

    /**
     * Sanitizes a log message by removing sensitive information
     */
    static sanitize(message: string): string {
        let sanitized = message;

        for (const { pattern, replacement } of this.SENSITIVE_PATTERNS) {
            sanitized = sanitized.replace(pattern, replacement);
        }

        return sanitized;
    }

    /**
     * Sanitizes any value (string, object, etc.) for logging
     */
    static sanitizeValue(value: unknown): unknown {
        if (typeof value === 'string') {
            return this.sanitize(value);
        }
        if (typeof value === 'object' && value !== null) {
            return JSON.parse(this.sanitize(JSON.stringify(value)));
        }
        return value;
    }

    /**
     * Creates a safe logger wrapper
     * Note: For production use, prefer Winston's format transformers
     * 
     * @deprecated Use Winston format transformers instead for better type safety
     */
    static createSafeLogger(_logger: Logger): void {
        // This method is deprecated in favor of using Winston's built-in format system
        // See: https://github.com/winstonjs/winston#formats
        console.warn('LogSanitizer.createSafeLogger is deprecated. Use Winston format transformers instead.');
    }
}
