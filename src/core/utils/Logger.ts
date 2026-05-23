import { Logger } from '../utils/Logger';

export class Logger {
  private namespace: string;

  constructor(namespace: string) {
    this.namespace = namespace;
  }

  public info(message: string, ...args: any[]): void {
    this.log('INFO', message, ...args);
  }

  public warn(message: string, ...args: any[]): void {
    this.log('WARN', message, ...args);
  }

  public error(message: string, ...args: any[]): void {
    this.log('ERROR', message, ...args);
  }

  public debug(message: string, ...args: any[]): void {
    this.log('DEBUG', message, ...args);
  }

  private log(level: string, message: string, ...args: any[]): void {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] [${level}] [${this.namespace}] ${message}`;

    // Always log to console
    if (level === 'error') {
      console.error(logMessage, ...args);
    } else if (level === 'warn') {
      console.warn(logMessage, ...args);
    } else if (level === 'info') {
      console.info(logMessage, ...args);
    } else {
      console.debug(logMessage, ...args);
    }

    // Optionally log to file (handled by winston in production)
  }
}