import type { CheckDefinition } from '../types.js';

type LighthouseRunner = (
  url: string,
  flags?: Record<string, unknown>,
  config?: unknown,
) => Promise<{ lhr?: unknown } | undefined>;

interface ChromeHandle {
  port: number;
  kill: () => Promise<void> | void;
}

async function loadLighthouseRunner(): Promise<LighthouseRunner | null> {
  try {
    const mod = await import('lighthouse');
    return (mod.default ?? mod) as LighthouseRunner;
  } catch {
    return null;
  }
}

async function launchChrome(): Promise<ChromeHandle | null> {
  try {
    const chromeLauncher = await import('chrome-launcher');
    return chromeLauncher.launch({ chromeFlags: ['--headless'] });
  } catch {
    return null;
  }
}

export const lighthouseCheck: CheckDefinition = {
  id: 'lighthouse',
  label: 'Lighthouse',
  isEnabled: (config) => Boolean(config.lighthouse),
  run: async (ctx) => {
    const lhConfig = ctx.config.lighthouse!;
    const lighthouse = await loadLighthouseRunner();
    const chrome = await launchChrome();
    if (!lighthouse || !chrome) {
      return {
        id: 'lighthouse',
        label: 'Lighthouse',
        status: 'skipped',
        summary: 'Install lighthouse and chrome-launcher to enable this check',
        durationMs: 0,
      };
    }

    let lhr: any;

    try {
      const result = await lighthouse(lhConfig.url, {
        port: chrome.port,
        output: 'json',
        logLevel: 'error',
      });
      lhr = result?.lhr;
    } finally {
      await chrome.kill();
    }

    if (!lhr) {
      return {
        id: 'lighthouse',
        label: 'Lighthouse',
        status: 'fail',
        summary: 'Lighthouse did not return a report',
        durationMs: 0,
      };
    }

    const thresholds = lhConfig.thresholds ?? {};
    const failing: Array<{ category: string; expected: number; actual: number }> = [];
    const scores: Record<string, number> = {};

    const categories = Object.entries(lhr.categories ?? {}) as Array<[string, { score?: number }]>;
    for (const [key, value] of categories) {
      scores[key] = value.score ?? 0;
    }

    for (const [category, minScore] of Object.entries(thresholds)) {
      const actual = scores[category] ?? 0;
      if (actual < minScore) {
        failing.push({ category, expected: minScore, actual });
      }
    }

    const status = failing.length > 0 ? 'fail' : 'pass';
    const summary =
      status === 'pass'
        ? 'All Lighthouse scores met configured thresholds'
        : `Lighthouse thresholds failed for ${failing.map((entry) => entry.category).join(', ')}`;

    return {
      id: 'lighthouse',
      label: 'Lighthouse',
      status,
      summary,
      durationMs: 0,
      data: { scores, failing },
    };
  },
};

