import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { existsSync } from 'node:fs';
import { z } from 'zod';
import type { PreflightConfig } from './types.js';

const buildSchema = z.object({
  command: z.string(),
  cwd: z.string().optional(),
  artifactDir: z.string().optional(),
  env: z.record(z.string()).optional(),
});

const apiContractSchema = z.object({
  id: z.string(),
  baselinePath: z.string(),
  candidatePath: z.string().optional(),
  remoteUrl: z.string().url().optional(),
  failOnAdditions: z.boolean().optional(),
});

const bundleGuardSchema = z.object({
  artifactGlob: z.string(),
  maxBytes: z.number().optional(),
  baselineBytesFile: z.string().optional(),
  maxGrowthPercent: z.number().optional(),
  updateBaselineOnPass: z.boolean().optional(),
});

const componentRenderingSchema = z.object({
  baseUrl: z.string().url(),
  routes: z.array(z.string()).min(1),
  waitFor: z.number().optional(),
  screenshotDir: z.string().optional(),
  viewport: z
    .object({
      width: z.number(),
      height: z.number(),
    })
    .optional(),
});

const uiRegressionSchema = z.object({
  baselineDir: z.string(),
  candidateDir: z.string(),
  diffDir: z.string(),
  threshold: z.number().optional(),
});

const runtimeConsoleSchema = z.object({
  baseUrl: z.string().url(),
  routes: z.array(z.string()).min(1),
  allowWarnings: z.boolean().optional(),
  waitFor: z.number().optional(),
});

const lighthouseSchema = z.object({
  url: z.string().url(),
  thresholds: z
    .object({
      performance: z.number().min(0).max(1).optional(),
      accessibility: z.number().min(0).max(1).optional(),
      seo: z.number().min(0).max(1).optional(),
      'best-practices': z.number().min(0).max(1).optional(),
      pwa: z.number().min(0).max(1).optional(),
    })
    .partial()
    .optional(),
});

const accessibilitySchema = z.object({
  baseUrl: z.string().url(),
  routes: z.array(z.string()).min(1),
  allowedImpactLevels: z.array(z.enum(['minor', 'moderate', 'serious', 'critical'])).optional(),
});

const reporterSchema = z.object({
  markdown: z
    .object({
      output: z.string(),
    })
    .optional(),
  json: z
    .object({
      output: z.string(),
    })
    .optional(),
});

export const configSchema = z.object({
  build: buildSchema.optional(),
  requiredEnv: z.array(z.string()).optional(),
  apiContracts: z.array(apiContractSchema).optional(),
  bundleGuard: bundleGuardSchema.optional(),
  componentRendering: componentRenderingSchema.optional(),
  uiRegression: uiRegressionSchema.optional(),
  runtimeConsole: runtimeConsoleSchema.optional(),
  lighthouse: lighthouseSchema.optional(),
  accessibility: accessibilitySchema.optional(),
  reporter: reporterSchema.optional(),
});

const DEFAULT_CONFIG_LOCATIONS = [
  'preflight.config.json',
  'preflight.config.mjs',
  'preflight.config.cjs',
  'preflight.config.js',
];

async function importModule(modulePath: string) {
  const url = pathToFileURL(modulePath).href;
  const imported = await import(url);
  return imported.default ?? imported.config ?? imported;
}

async function readConfigAt(resolvedPath: string): Promise<unknown> {
  const ext = path.extname(resolvedPath);
  if (ext === '.json') {
    const raw = await fs.readFile(resolvedPath, 'utf8');
    return JSON.parse(raw);
  }
  if (ext === '.js' || ext === '.mjs' || ext === '.cjs') {
    return importModule(resolvedPath);
  }
  throw new Error(`Unsupported config extension: ${ext}`);
}

function discoverConfig(cwd: string) {
  for (const candidate of DEFAULT_CONFIG_LOCATIONS) {
    const fullPath = path.resolve(cwd, candidate);
    if (existsSync(fullPath)) {
      return fullPath;
    }
  }
  return undefined;
}

export async function loadConfig(configPath?: string, cwd = process.cwd()): Promise<PreflightConfig> {
  const resolvedPath = configPath ? path.resolve(cwd, configPath) : discoverConfig(cwd);
  if (!resolvedPath) {
    throw new Error('No preflight config found. Provide --config or add preflight.config.json');
  }
  const raw = await readConfigAt(resolvedPath);
  const parsed = configSchema.parse(raw) as PreflightConfig;
  return parsed;
}

