import winston from 'winston';
import path from 'path';
import fs from 'fs';

const getRunId = () => {
    if (process.env.RUN_ID) return process.env.RUN_ID;
    // Fallback if env not set (shouldn't happen with correct globalSetup)
    return new Date().toISOString().split('T')[0]; 
};
const getLogDir = () => path.join(process.cwd(), 'tests', 'logs', getRunId());

// Ensure log directory exists (lazy creation handled in factory)

const format = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.printf((info) => `${info.timestamp} [${info.level.toUpperCase()}]: ${info.message}`)
);

// Default logger (global actions)
export const logger = winston.createLogger({
  level: 'info',
  format,
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: path.join(getLogDir(), 'execution.log') }),
    new winston.transports.File({ filename: path.join(getLogDir(), 'error.log'), level: 'error' }),
  ],
});

// Factory for test-specific loggers
// Factory for test-specific loggers
export const createTestLogger = (testName: string, fileName?: string) => {
  const sanitized = (fileName || testName).replace(/[^a-z0-9]/gi, '_');
  const dir = getLogDir();
  
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  return winston.createLogger({
    level: 'info',
    format,
    transports: [
      new winston.transports.File({ filename: path.join(dir, `${sanitized}.log`) }),
      // Also log errors to the main error log for aggregation
      new winston.transports.File({ filename: path.join(dir, 'error.log'), level: 'error' }), 
    ],
  });
};
