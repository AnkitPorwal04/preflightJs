import chalk from 'chalk';
import type { CheckResult } from '../types.js';
import { Logger } from '../utils/logger.js';

function formatStatus(status: CheckResult['status']) {
  switch (status) {
    case 'pass':
      return chalk.green.bold('PASS');
    case 'fail':
      return chalk.red.bold('FAIL');
    case 'warn':
      return chalk.yellow.bold('WARN');
    case 'skipped':
    default:
      return chalk.gray.bold('SKIP');
  }
}

export function renderConsoleReport(results: CheckResult[], logger: Logger) {
  const counts = results.reduce(
    (acc, result) => {
      acc[result.status] += 1;
      return acc;
    },
    { pass: 0, fail: 0, warn: 0, skipped: 0 },
  );

  logger.info(`Preflight summary: ${chalk.green(`${counts.pass} pass`)}, ${chalk.red(`${counts.fail} fail`)}, ${chalk.yellow(`${counts.warn} warn`)}, ${chalk.gray(`${counts.skipped} skip`)}`);

  for (const result of results) {
    logger.info(`${formatStatus(result.status)} ${result.label} - ${result.summary}`);
  }
}

