import { execa } from 'execa';

export interface RunCommandOptions {
  cwd?: string;
  env?: NodeJS.ProcessEnv;
  timeoutMs?: number;
}

export interface RunCommandResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  durationMs: number;
}

export async function runCommand(command: string, options: RunCommandOptions = {}): Promise<RunCommandResult> {
  const start = performance.now();
  const subprocess = execa(command, {
    shell: true,
    cwd: options.cwd,
    env: options.env,
    timeout: options.timeoutMs,
  });
  try {
    const { stdout, stderr, exitCode } = await subprocess;
    return {
      stdout,
      stderr,
      exitCode: exitCode ?? 0,
      durationMs: performance.now() - start,
    };
  } catch (error) {
    if (error instanceof Error && 'stdout' in error && 'stderr' in error) {
      const stdout = String((error as any).stdout ?? '');
      const stderr = String((error as any).stderr ?? '');
      const exitCode = Number((error as any).exitCode ?? 1);
      return {
        stdout,
        stderr,
        exitCode,
        durationMs: performance.now() - start,
      };
    }
    throw error;
  }
}

