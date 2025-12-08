import type { Logger } from './utils/logger.js';

export type CheckStatus = 'pass' | 'fail' | 'warn' | 'skipped';

export interface CheckResult {
  id: string;
  label: string;
  status: CheckStatus;
  summary: string;
  durationMs: number;
  details?: string;
  data?: Record<string, unknown>;
  artifacts?: string[];
}

export interface BuildConfig {
  command: string;
  cwd?: string;
  artifactDir?: string;
  env?: Record<string, string>;
}

export interface ApiContractConfig {
  id: string;
  baselinePath: string;
  candidatePath?: string;
  remoteUrl?: string;
  failOnAdditions?: boolean;
}

export interface BundleGuardConfig {
  artifactGlob: string;
  maxBytes?: number;
  baselineBytesFile?: string;
  maxGrowthPercent?: number;
  updateBaselineOnPass?: boolean;
}

export interface ComponentRenderingConfig {
  baseUrl: string;
  routes: string[];
  waitFor?: number;
  screenshotDir?: string;
  viewport?: {
    width: number;
    height: number;
  };
}

export interface UiRegressionConfig {
  baselineDir: string;
  candidateDir: string;
  diffDir: string;
  threshold?: number;
}

export interface RuntimeConsoleConfig {
  baseUrl: string;
  routes: string[];
  allowWarnings?: boolean;
  waitFor?: number;
}

export type LighthouseCategory = 'performance' | 'accessibility' | 'seo' | 'best-practices' | 'pwa';

export interface LighthouseConfig {
  url: string;
  thresholds: Partial<Record<LighthouseCategory, number>>;
}

export type AxeImpact = 'minor' | 'moderate' | 'serious' | 'critical';

export interface AccessibilityConfig {
  baseUrl: string;
  routes: string[];
  allowedImpactLevels?: AxeImpact[];
}

export interface ReporterConfig {
  markdown?: {
    output: string;
  };
  json?: {
    output: string;
  };
}

export interface PreflightConfig {
  build?: BuildConfig;
  requiredEnv?: string[];
  apiContracts?: ApiContractConfig[];
  bundleGuard?: BundleGuardConfig;
  componentRendering?: ComponentRenderingConfig;
  uiRegression?: UiRegressionConfig;
  runtimeConsole?: RuntimeConsoleConfig;
  lighthouse?: LighthouseConfig;
  accessibility?: AccessibilityConfig;
  reporter?: ReporterConfig;
}

export interface CheckContext {
  rootDir: string;
  tmpDir: string;
  config: PreflightConfig;
  env: NodeJS.ProcessEnv;
  logger: Logger;
}

export interface CheckDefinition {
  id: string;
  label: string;
  isEnabled?: (config: PreflightConfig) => boolean;
  run: (context: CheckContext) => Promise<CheckResult>;
}

export interface RunnerOptions {
  configPath?: string;
  silent?: boolean;
  tmpDir?: string;
}

