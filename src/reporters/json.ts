import fs from 'node:fs/promises';
import path from 'node:path';
import type { CheckResult } from '../types.js';

export async function writeJsonReport(results: CheckResult[], filePath: string) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(
    filePath,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        results,
      },
      null,
      2,
    ),
  );
}

