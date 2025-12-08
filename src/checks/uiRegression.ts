import path from 'node:path';
import fs from 'node:fs/promises';
import { globby } from 'globby';
import type { CheckDefinition } from '../types.js';

type PixelmatchFn = (img1: Buffer | Uint8Array, img2: Buffer | Uint8Array, output: Buffer | Uint8Array, width: number, height: number, options?: { threshold?: number }) => number;

async function loadPixelmatch(): Promise<PixelmatchFn | null> {
  try {
    const mod = await import('pixelmatch');
    return (mod.default ?? mod) as PixelmatchFn;
  } catch {
    return null;
  }
}

async function loadPNG(): Promise<typeof import('pngjs').PNG | null> {
  try {
    const mod = await import('pngjs');
    return mod.PNG;
  } catch {
    return null;
  }
}

export const uiRegressionCheck: CheckDefinition = {
  id: 'ui-regression',
  label: 'UI regression',
  isEnabled: (config) => Boolean(config.uiRegression),
  run: async (ctx) => {
    const regression = ctx.config.uiRegression!;
    const pixelmatch = await loadPixelmatch();
    const PNG = await loadPNG();
    if (!pixelmatch || !PNG) {
      return {
        id: 'ui-regression',
        label: 'UI regression',
        status: 'skipped',
        summary: 'Install pixelmatch and pngjs to enable visual diffing',
        durationMs: 0,
      };
    }

    const candidateDir = path.resolve(ctx.rootDir, regression.candidateDir);
    const baselineDir = path.resolve(ctx.rootDir, regression.baselineDir);
    const diffDir = path.resolve(ctx.rootDir, regression.diffDir);
    await fs.mkdir(diffDir, { recursive: true });

    const candidateFiles = await globby(['**/*.png'], { cwd: candidateDir });
    if (candidateFiles.length === 0) {
      return {
        id: 'ui-regression',
        label: 'UI regression',
        status: 'warn',
        summary: 'No candidate screenshots found',
        durationMs: 0,
      };
    }

    const threshold = regression.threshold ?? 0.1;
    const diffs: Array<{ file: string; mismatch: number; diffPath?: string; message?: string }> = [];

    for (const relativePath of candidateFiles) {
      const candidatePath = path.join(candidateDir, relativePath);
      const baselinePath = path.join(baselineDir, relativePath);
      const diffPath = path.join(diffDir, relativePath);

      try {
        await fs.mkdir(path.dirname(diffPath), { recursive: true });
        const candidateBuffer = await fs.readFile(candidatePath);
        const baselineBuffer = await fs.readFile(baselinePath);
        const candidatePng = PNG.sync.read(candidateBuffer);
        const baselinePng = PNG.sync.read(baselineBuffer);
        if (candidatePng.width !== baselinePng.width || candidatePng.height !== baselinePng.height) {
          diffs.push({ file: relativePath, mismatch: 1, message: 'Dimension mismatch' });
          continue;
        }
        const diffPng = new PNG({ width: candidatePng.width, height: candidatePng.height });
        const diffPixels = pixelmatch(
          candidatePng.data,
          baselinePng.data,
          diffPng.data,
          candidatePng.width,
          candidatePng.height,
          { threshold },
        );
        const mismatch = diffPixels / (candidatePng.width * candidatePng.height);
        if (mismatch > threshold) {
          await fs.writeFile(diffPath, PNG.sync.write(diffPng));
          diffs.push({ file: relativePath, mismatch, diffPath });
        }
      } catch (error) {
        diffs.push({
          file: relativePath,
          mismatch: 1,
          message: error instanceof Error ? error.message : String(error),
        });
      }
    }

    const failing = diffs.filter((diff) => diff.mismatch > threshold);
    const status = failing.length > 0 ? 'fail' : 'pass';
    const summary =
      status === 'pass'
        ? 'No visual diffs above threshold'
        : `Detected ${failing.length} visual regressions (threshold ${threshold})`;

    return {
      id: 'ui-regression',
      label: 'UI regression',
      status,
      summary,
      durationMs: 0,
      data: { diffs },
      artifacts: failing.map((diff) => diff.diffPath).filter(Boolean) as string[],
    };
  },
};

