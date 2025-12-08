import fs from 'node:fs/promises';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { loadConfig } from './config.js';
import { getEnabledChecks } from './checks/index.js';
import { renderConsoleReport } from './reporters/console.js';
import { writeJsonReport } from './reporters/json.js';
import { writeMarkdownReport } from './reporters/markdown.js';
import type { CheckResult, PreflightConfig, RunnerOptions } from './types.js';
import { Logger } from './utils/logger.js';

export async function runPreflight(options: RunnerOptions = {}) {
  const rootDir = process.cwd();
  const config = await loadConfig(options.configPath, rootDir);
  const tmpDir = options.tmpDir ?? path.join(rootDir, '.preflight', '.tmp');
  await fs.mkdir(tmpDir, { recursive: true });

  const logger = new Logger(options.silent);
  const checks = getEnabledChecks(config);

  if (checks.length === 0) {
    throw new Error('No checks are enabled. Add at least one block to the config file.');
  }

  const results: CheckResult[] = [];
  for (const check of checks) {
    logger.info(`Running ${check.label}`);
    const start = performance.now();
    try {
      const rawResult = await check.run({
        rootDir,
        tmpDir,
        config,
        env: process.env,
        logger,
      });
      const duration = performance.now() - start;
      results.push({
        ...rawResult,
        durationMs: rawResult.durationMs ?? duration,
      });
    } catch (error) {
      const duration = performance.now() - start;
      results.push({
        id: check.id,
        label: check.label,
        status: 'fail',
        summary: 'Check crashed',
        durationMs: duration,
        details: error instanceof Error ? error.stack ?? error.message : String(error),
      });
    }
  }

  renderConsoleReport(results, logger);
  await emitReports(results, config, rootDir);

  return { results };
}

async function emitReports(results: CheckResult[], config: PreflightConfig, rootDir: string) {
  if (!config.reporter) {
    return;
  }
  if (config.reporter.markdown?.output) {
    const outPath = path.resolve(rootDir, config.reporter.markdown.output);
    await writeMarkdownReport(results, outPath);
  }
  if (config.reporter.json?.output) {
    const outPath = path.resolve(rootDir, config.reporter.json.output);
    await writeJsonReport(results, outPath);
  }
}

