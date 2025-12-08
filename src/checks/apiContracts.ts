import fs from 'node:fs/promises';
import path from 'node:path';
import type { CheckDefinition } from '../types.js';

interface DiffSummary {
  added: string[];
  removed: string[];
  changed: string[];
}

function walkDiff(base: unknown, candidate: unknown, prefix = ''): DiffSummary {
  if (typeof base !== 'object' || base === null || typeof candidate !== 'object' || candidate === null) {
    if (JSON.stringify(base) === JSON.stringify(candidate)) {
      return { added: [], removed: [], changed: [] };
    }
    return { added: [], removed: [], changed: [prefix || '/'] };
  }

  if (Array.isArray(base) || Array.isArray(candidate)) {
    if (JSON.stringify(base) === JSON.stringify(candidate)) {
      return { added: [], removed: [], changed: [] };
    }
    return { added: [], removed: [], changed: [prefix || '/'] };
  }

  const baseKeys = new Set(Object.keys(base as Record<string, unknown>));
  const candidateKeys = new Set(Object.keys(candidate as Record<string, unknown>));
  const summary: DiffSummary = { added: [], removed: [], changed: [] };

  for (const key of baseKeys) {
    if (!candidateKeys.has(key)) {
      summary.removed.push(`${prefix}/${key}`);
    } else {
      const nested = walkDiff(
        (base as Record<string, unknown>)[key],
        (candidate as Record<string, unknown>)[key],
        `${prefix}/${key}`,
      );
      summary.added.push(...nested.added);
      summary.removed.push(...nested.removed);
      summary.changed.push(...nested.changed);
    }
  }

  for (const key of candidateKeys) {
    if (!baseKeys.has(key)) {
      summary.added.push(`${prefix}/${key}`);
    }
  }

  return summary;
}

async function readJson(filePath: string) {
  const contents = await fs.readFile(filePath, 'utf8');
  return JSON.parse(contents);
}

async function loadCandidate(configPath?: string, remoteUrl?: string) {
  if (configPath) {
    return readJson(configPath);
  }
  if (remoteUrl) {
    const response = await fetch(remoteUrl);
    if (!response.ok) {
      throw new Error(`Failed to download schema from ${remoteUrl} (${response.status})`);
    }
    return response.json();
  }
  throw new Error('No candidate schema defined');
}

export const apiContractCheck: CheckDefinition = {
  id: 'api-contracts',
  label: 'API contracts',
  isEnabled: (config) => Boolean(config.apiContracts?.length),
  run: async (ctx) => {
    const results = [];
    let failCount = 0;
    let warnCount = 0;

    for (const contract of ctx.config.apiContracts ?? []) {
      const baselinePath = path.resolve(ctx.rootDir, contract.baselinePath);
      const candidatePath = contract.candidatePath ? path.resolve(ctx.rootDir, contract.candidatePath) : undefined;
      const baseline = await readJson(baselinePath);
      const candidate = await loadCandidate(candidatePath, contract.remoteUrl);
      const diff = walkDiff(baseline, candidate);
      const failOnAdditions = contract.failOnAdditions ?? true;
      const hasRemovals = diff.removed.length > 0;
      const hasChanges = diff.changed.length > 0;
      const hasAdditions = diff.added.length > 0;
      let status: 'pass' | 'warn' | 'fail' = 'pass';
      if (hasRemovals || hasChanges || (hasAdditions && failOnAdditions)) {
        status = 'fail';
        failCount += 1;
      } else if (hasAdditions && !failOnAdditions) {
        status = 'warn';
        warnCount += 1;
      }
      results.push({
        id: contract.id,
        status,
        diff,
      });
    }

    const status = failCount > 0 ? 'fail' : warnCount > 0 ? 'warn' : 'pass';
    const summary =
      status === 'pass'
        ? 'Contracts match the expected schemas'
        : `Detected ${failCount} failing contracts and ${warnCount} warnings`;

    return {
      id: 'api-contracts',
      label: 'API contracts',
      status,
      summary,
      durationMs: 0,
      data: { results },
    };
  },
};

