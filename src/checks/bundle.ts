import path from 'node:path';
import fs from 'node:fs/promises';
import { globby } from 'globby';
import type { CheckDefinition } from '../types.js';

async function readBaseline(filePath: string) {
  try {
    const contents = await fs.readFile(filePath, 'utf8');
    return JSON.parse(contents) as { totalBytes: number };
  } catch (error) {
    return undefined;
  }
}

async function writeBaseline(filePath: string, totalBytes: number) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify({ totalBytes }, null, 2));
}

export const bundleCheck: CheckDefinition = {
  id: 'bundle',
  label: 'Bundle guard',
  isEnabled: (config) => Boolean(config.bundleGuard?.artifactGlob),
  run: async (ctx) => {
    const guard = ctx.config.bundleGuard!;
    const files = await globby(guard.artifactGlob, { cwd: ctx.rootDir, absolute: true });
    if (files.length === 0) {
      return {
        id: 'bundle',
        label: 'Bundle guard',
        status: 'warn',
        summary: `No artifacts matched pattern ${guard.artifactGlob}`,
        durationMs: 0,
      };
    }

    let totalBytes = 0;
    for (const file of files) {
      const stat = await fs.stat(file);
      totalBytes += stat.size;
    }

    const details = `Total size ${totalBytes} bytes across ${files.length} files`;
    let status: 'pass' | 'warn' | 'fail' = 'pass';
    const data: Record<string, unknown> = { totalBytes, files };

    if (guard.maxBytes && totalBytes > guard.maxBytes) {
      status = 'fail';
    }

    if (guard.baselineBytesFile) {
      const baselinePath = path.resolve(ctx.rootDir, guard.baselineBytesFile);
      const baseline = await readBaseline(baselinePath);
      if (baseline) {
        const growth = ((totalBytes - baseline.totalBytes) / baseline.totalBytes) * 100;
        data.baseline = baseline.totalBytes;
        data.growthPercent = Number.isFinite(growth) ? Number(growth.toFixed(2)) : 0;
        if (guard.maxGrowthPercent && growth > guard.maxGrowthPercent) {
          status = 'fail';
        }
      }
      if (status === 'pass' && guard.updateBaselineOnPass) {
        await writeBaseline(baselinePath, totalBytes);
      }
    }

    return {
      id: 'bundle',
      label: 'Bundle guard',
      status,
      summary: status === 'pass' ? 'Bundle size within limits' : 'Bundle size exceeded thresholds',
      durationMs: 0,
      details,
      data,
    };
  },
};

