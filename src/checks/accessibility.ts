import type { CheckDefinition } from '../types.js';
import { loadPlaywright } from '../utils/playwright.js';

type AxeModule = typeof import('@axe-core/playwright');

async function loadAxeModule(): Promise<AxeModule | null> {
  try {
    return await import('@axe-core/playwright');
  } catch {
    return null;
  }
}

export const accessibilityCheck: CheckDefinition = {
  id: 'accessibility',
  label: 'Accessibility',
  isEnabled: (config) => Boolean(config.accessibility),
  run: async (ctx) => {
    const a11yConfig = ctx.config.accessibility!;
    const playwright = await loadPlaywright();
    const axeModule = await loadAxeModule();
    if (!playwright || !axeModule) {
      return {
        id: 'accessibility',
        label: 'Accessibility',
        status: 'skipped',
        summary: 'Install playwright and @axe-core/playwright to enable this check',
        durationMs: 0,
      };
    }

    const { AxeBuilder } = axeModule;
    const browser = await playwright.chromium.launch({ headless: true });
    const violations: Array<{
      route: string;
      id: string;
      impact: string | null;
      description: string;
      nodes: number;
    }> = [];

    const allowList = new Set(a11yConfig.allowedImpactLevels ?? []);

    try {
      for (const route of a11yConfig.routes) {
        const page = await browser.newPage();
        try {
          await page.goto(new URL(route, a11yConfig.baseUrl).toString(), { waitUntil: 'networkidle' });
          const results = await new AxeBuilder({ page }).analyze();
          for (const violation of results.violations ?? []) {
            const impact = violation.impact ?? 'minor';
            if (allowList.has(impact as any)) {
              continue;
            }
            violations.push({
              route,
              id: violation.id,
              impact,
              description: violation.description,
              nodes: violation.nodes?.length ?? 0,
            });
          }
        } finally {
          await page.close();
        }
      }
    } finally {
      await browser.close();
    }

    const status = violations.length > 0 ? 'fail' : 'pass';
    const summary =
      status === 'pass'
        ? 'No accessibility violations over allowed impact levels'
        : `Detected ${violations.length} accessibility violations`;

    return {
      id: 'accessibility',
      label: 'Accessibility',
      status,
      summary,
      durationMs: 0,
      data: { violations },
    };
  },
};

