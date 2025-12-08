import path from 'node:path';
import fs from 'node:fs';
import { runCommand } from '../utils/exec.js';
import type { CheckDefinition } from '../types.js';

export const buildCheck: CheckDefinition = {
  id: 'build',
  label: 'Build validation',
  isEnabled: (config) => Boolean(config.build?.command),
  run: async (ctx) => {
    const buildConfig = ctx.config.build!;
    const { stdout, stderr, exitCode, durationMs } = await runCommand(buildConfig.command, {
      cwd: buildConfig.cwd ? path.resolve(ctx.rootDir, buildConfig.cwd) : ctx.rootDir,
      env: {
        ...process.env,
        ...buildConfig.env,
      },
    });

    if (exitCode !== 0) {
      return {
        id: 'build',
        label: 'Build validation',
        status: 'fail',
        summary: `Build command exited with code ${exitCode}`,
        durationMs,
        details: stderr || stdout,
      };
    }

    const artifacts: string[] = [];
    if (buildConfig.artifactDir) {
      const artifactPath = path.resolve(ctx.rootDir, buildConfig.artifactDir);
      if (fs.existsSync(artifactPath)) {
        artifacts.push(artifactPath);
      }
    }

    return {
      id: 'build',
      label: 'Build validation',
      status: 'pass',
      summary: `Build succeeded in ${durationMs.toFixed(0)} ms`,
      durationMs,
      details: stdout,
      artifacts,
    };
  },
};

