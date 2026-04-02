import chalk from 'chalk';

const log = console.log;

export const logger = {
  info: (message: string, ...args: any[]) => {
    log(chalk.blue('[INFO]'), message, ...args);
  },
  success: (message: string, ...args: any[]) => {
    log(chalk.green('[SUCCESS]'), message, ...args);
  },
  warn: (message: string, ...args: any[]) => {
    log(chalk.yellow('[WARN]'), message, ...args);
  },
  error: (message: string, ...args: any[]) => {
    log(chalk.red('[ERROR]'), message, ...args);
  },
  debug: (message: string, ...args: any[]) => {
    if (process.env.NODE_ENV === 'development') {
      log(chalk.magenta('[DEBUG]'), message, ...args);
    }
  },
  request: (method: string, url: string, ip?: string) => {
    log(chalk.cyan('[REQUEST]'), `${method} ${url}`, ip ? `from ${ip}` : '');
  },
  response: (method: string, url: string, statusCode: number, duration: number) => {
    const statusColor = statusCode >= 500 ? 'red' : statusCode >= 400 ? 'yellow' : 'green';
    log(chalk.cyan('[RESPONSE]'), `${method} ${url} ${chalk[statusColor](statusCode)} - ${duration}ms`);
  },
};
