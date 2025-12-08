import chalk from 'chalk';

export type LogLevel = 'info' | 'warn' | 'error' | 'success';

export class Logger {
  constructor(private readonly silent = false) {}

  private format(level: LogLevel, message: string): string {
    const tag = {
      info: chalk.blue('info'),
      warn: chalk.yellow('warn'),
      error: chalk.red('error'),
      success: chalk.green('pass'),
    }[level];
    return `${chalk.gray(new Date().toISOString())} ${tag} ${message}`;
  }

  info(message: string) {
    if (!this.silent) {
      console.log(this.format('info', message));
    }
  }

  warn(message: string) {
    if (!this.silent) {
      console.warn(this.format('warn', message));
    }
  }

  error(message: string) {
    if (!this.silent) {
      console.error(this.format('error', message));
    }
  }

  success(message: string) {
    if (!this.silent) {
      console.log(this.format('success', message));
    }
  }
}

