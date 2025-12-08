import path from 'node:path';
import fs from 'node:fs/promises';
import type { CheckDefinition } from '../types.js';
import { loadPlaywright } from '../utils/playwright.js';

function sanitizeRoute(route: string) {
  return route.replace(/[^a-z0-9]/gi, '_').replace(/_{2,}/g, '_').replace(/^_+|_+$/g, '');
}

export const componentRenderingCheck: CheckDefinition = {
  id: 'component-rendering',
  label: 'Component rendering',
  isEnabled: (config) => Boolean(config.componentRendering),
  run: async (ctx) => {
    const rendering = ctx.config.componentRendering!;
    const playwright = await loadPlaywright();
    if (!playwright) {
      return {
        id: 'component-rendering',
        label: 'Component rendering',
        status: 'skipped',
        summary: 'Playwright is not installed. Run `npm install playwright` to enable this check.',
        durationMs: 0,
      };
    }

    const browser = await playwright.chromium.launch({ headless: true });
    const results: Array<{ route: string; errors: string[]; screenshot?: string }> = [];

    try {
      for (const route of rendering.routes) {
        const page = await browser.newPage({ viewport: rendering.viewport ?? { width: 1280, height: 720 } });
        const errors: string[] = [];
        page.on('pageerror', (error: Error) => errors.push(error.message));
        page.on('console', (msg: any) => {
          if (msg.type() === 'error') {
            errors.push(msg.text());
          }
        });
        const targetUrl = new URL(route, rendering.baseUrl).toString();
        try {
          const response = await page.goto(targetUrl, { waitUntil: 'networkidle' });
          if (!response || !response.ok()) {
            errors.push(`Navigation failed with status ${response?.status()}`);
          }
          if (rendering.waitFor) {
            await page.waitForTimeout(rendering.waitFor);
          }
        } catch (error) {
          errors.push(error instanceof Error ? error.message : String(error));
        }

        let screenshotPath: string | undefined;
        if (rendering.screenshotDir) {
          const dir = path.resolve(ctx.rootDir, rendering.screenshotDir);
          await fs.mkdir(dir, { recursive: true });
          screenshotPath = path.join(dir, `${sanitizeRoute(route) || 'root'}.png`);
          await page.screenshot({ path: screenshotPath, fullPage: true });
        }

        await page.close();
        results.push({ route, errors, screenshot: screenshotPath });
      }
    } finally {
      await browser.close();
    }

    const failing = results.filter((result) => result.errors.length > 0);
    const status = failing.length > 0 ? 'fail' : 'pass';
    const summary =
      status === 'pass'
        ? `Rendered ${results.length} routes without errors`
        : `Detected rendering issues on ${failing.length} of ${results.length} routes`;

    return {
      id: 'component-rendering',
      label: 'Component rendering',
      status,
      summary,
      durationMs: 0,
      data: { results },
      artifacts: results.map((result) => result.screenshot).filter(Boolean) as string[],
    };
  },
};

