#!/usr/bin/env node
import { Command } from 'commander';
import { runPreflight } from './runner.js';

const program = new Command()
  .name('preflightjs')
  .description('Automated sanity checks for frontend deployments')
  .option('-c, --config <path>', 'Path to a preflight config file')
  .option('--silent', 'Reduce console output')
  .parse(process.argv);

const options = program.opts<{ config?: string; silent?: boolean }>();

runPreflight({ configPath: options.config, silent: options.silent })
  .then(({ results }) => {
    const hasFailures = results.some((result) => result.status === 'fail');
    process.exit(hasFailures ? 1 : 0);
  })
  .catch((error) => {
    console.error(error instanceof Error ? error.stack ?? error.message : error);
    process.exit(1);
  });

