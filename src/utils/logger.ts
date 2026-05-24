import { createLogger, format, transports } from 'winston';
import * as path from 'path';
import * as fs from 'fs';

const logsDir = path.resolve('test-results/logs');
if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir, { recursive: true });

const { combine, timestamp, colorize, printf, json, errors } = format;

const consoleFormat = printf(({ level, message, timestamp: ts, stack }) => {
  return stack
    ? `[${ts}] ${level}: ${message}\n${stack}`
    : `[${ts}] ${level}: ${message}`;
});

export const logger = createLogger({
  level: process.env.LOG_LEVEL ?? 'info',
  format: combine(errors({ stack: true }), timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }), json()),
  transports: [
    new transports.Console({
      format: combine(
        colorize({ all: true }),
        timestamp({ format: 'HH:mm:ss' }),
        consoleFormat,
      ),
    }),
    new transports.File({
      filename: path.join(logsDir, 'test-run.log'),
      maxsize: 5_242_880,
      maxFiles: 5,
    }),
    new transports.File({
      filename: path.join(logsDir, 'errors.log'),
      level: 'error',
      maxsize: 5_242_880,
    }),
  ],
});

export const testLogger = {
  step: (msg: string) => logger.info(`  ➤ ${msg}`),
  info: (msg: string) => logger.info(msg),
  warn: (msg: string) => logger.warn(msg),
  error: (msg: string, err?: Error) => logger.error(msg, { stack: err?.stack }),
  debug: (msg: string, meta?: object) => logger.debug(msg, meta),
  pass: (msg: string) => logger.info(`  ✅ PASS: ${msg}`),
  fail: (msg: string) => logger.error(`  ❌ FAIL: ${msg}`),
  section: (title: string) => logger.info(`\n${'─'.repeat(60)}\n  ${title}\n${'─'.repeat(60)}`),
};
