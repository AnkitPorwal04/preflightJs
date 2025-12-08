import type { CheckDefinition, PreflightConfig } from '../types.js';
import { accessibilityCheck } from './accessibility.js';
import { apiContractCheck } from './apiContracts.js';
import { buildCheck } from './build.js';
import { bundleCheck } from './bundle.js';
import { componentRenderingCheck } from './componentRendering.js';
import { envCheck } from './env.js';
import { lighthouseCheck } from './lighthouse.js';
import { runtimeConsoleCheck } from './runtimeConsole.js';
import { uiRegressionCheck } from './uiRegression.js';

const allChecks: CheckDefinition[] = [
  buildCheck,
  envCheck,
  apiContractCheck,
  bundleCheck,
  componentRenderingCheck,
  uiRegressionCheck,
  runtimeConsoleCheck,
  lighthouseCheck,
  accessibilityCheck,
];

export function getEnabledChecks(config: PreflightConfig) {
  return allChecks.filter((check) => (check.isEnabled ? check.isEnabled(config) : true));
}

