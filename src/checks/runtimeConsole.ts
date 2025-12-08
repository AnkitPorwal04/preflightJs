import type { CheckDefinition } from '../types.js';
import { loadPlaywright } from '../utils/playwright.js';

export const runtimeConsoleCheck: CheckDefinition = {
  id: 'runtime-console',
  label: 'Runtime console monitor',
  isEnabled: (config) => Boolean(config.runtimeConsole),
  run: async (ctx) => {
    const consoleConfig = ctx.config.runtimeConsole!;
    const playwright = await loadPlaywright();
    if (!playwright) {
      return {
        id: 'runtime-console',
        label: 'Runtime console monitor',
        status: 'skipped',
        summary: 'Playwright is not installed. Run `npm install playwright` to enable this check.',
        durationMs: 0,
      };
    }

    const browser = await playwright.chromium.launch({ headless: true });
    const routeResults: Array<{ route: string; errors: string[]; warnings: string[] }> = [];

    try {
      for (const route of consoleConfig.routes) {
        const errors: string[] = [];
        const warnings: string[] = [];
        const page = await browser.newPage();
        page.on('console', (msg: any) => {
          if (msg.type() === 'error') {
            errors.push(msg.text());
          } else if (msg.type() === 'warning') {
            warnings.push(msg.text());
          }
        });
        try {
          await page.goto(new URL(route, consoleConfig.baseUrl).toString(), { waitUntil: 'networkidle' });
          if (consoleConfig.waitFor) {
            await page.waitForTimeout(consoleConfig.waitFor);
          }
        } catch (error) {
          errors.push(error instanceof Error ? error.message : String(error));
        } finally {
          await page.close();
        }
        routeResults.push({ route, errors, warnings });
      }
    } finally {
      await browser.close();
    }

    const hasErrors = routeResults.some((result) => result.errors.length > 0);
    const hasWarnings =
      !consoleConfig.allowWarnings && routeResults.some((result) => result.warnings.length > 0);
    const status = hasErrors ? 'fail' : hasWarnings ? 'warn' : 'pass';
    const summary =
      status === 'pass'
        ? 'No console errors detected'
        : hasErrors
          ? 'Console errors found while exercising routes'
          : 'Console warnings detected';

    return {
      id: 'runtime-console',
      label: 'Runtime console monitor',
      status,
      summary,
      durationMs: 0,
      data: { routeResults },
    };
  },
};

