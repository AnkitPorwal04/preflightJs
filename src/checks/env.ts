import type { CheckDefinition } from '../types.js';

export const envCheck: CheckDefinition = {
  id: 'env',
  label: 'Environment variables',
  isEnabled: (config) => Boolean(config.requiredEnv?.length),
  run: async (ctx) => {
    const required = ctx.config.requiredEnv ?? [];
    const missing = required.filter((key) => !ctx.env[key] || ctx.env[key] === '');
    if (missing.length > 0) {
      return {
        id: 'env',
        label: 'Environment variables',
        status: 'fail',
        summary: `Missing ${missing.length} required variables`,
        durationMs: 0,
        details: `Missing variables: ${missing.join(', ')}`,
      };
    }

    return {
      id: 'env',
      label: 'Environment variables',
      status: 'pass',
      summary: `All ${required.length} variables are set`,
      durationMs: 0,
    };
  },
};

