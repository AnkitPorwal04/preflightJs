import type { Snapshot } from '@/types/check';

export const sampleSnapshot: Snapshot = {
  takenAt: new Date().toISOString(),
  releaseName: 'preprod-frontend@v0.28.4',
  commitSha: 'cafe12b',
  checks: [
    {
      id: 'build',
      label: 'Build validation',
      status: 'pass',
      summary: 'Next.js build succeeded in 142s.',
      details: 'App bundled for edge + node targets with zero warnings.',
      tags: ['build', 'ci'],
    },
    {
      id: 'env',
      label: 'Environment variables',
      status: 'fail',
      summary: 'Missing SENTRY_DSN in pre-production env.',
      details: 'Set SENTRY_DSN in the preprod group before shipping.',
      tags: ['config'],
    },
    {
      id: 'api-contracts',
      label: 'API contracts',
      status: 'warn',
      summary: '2 additive changes detected in /users schema.',
      details: 'Fields `avatarUrl` and `timezone` added. Review consumers.',
      tags: ['api', 'schema'],
    },
    {
      id: 'bundle',
      label: 'Bundle guard',
      status: 'pass',
      summary: 'Total JS+CSS payload 420kb (under 500kb limit).',
      tags: ['performance'],
    },
    {
      id: 'component-rendering',
      label: 'Component rendering',
      status: 'pass',
      summary: 'All 8 smoke routes rendered without console errors.',
      tags: ['playwright', 'smoke'],
    },
    {
      id: 'ui-regression',
      label: 'Visual regression',
      status: 'warn',
      summary: 'Diff on CheckoutSummary screenshot (0.18 mismatch).',
      details: 'Hero headline moved 12px; confirm expected.',
      tags: ['visual'],
    },
    {
      id: 'runtime-console',
      label: 'Runtime console monitor',
      status: 'pass',
      summary: 'No console errors or warnings captured.',
      tags: ['runtime'],
    },
    {
      id: 'lighthouse',
      label: 'Lighthouse audit',
      status: 'fail',
      summary: 'Performance 0.69 (<0.8). Other categories pass.',
      details: 'Largest Contentful Paint regressed to 4.1s.',
      tags: ['lighthouse', 'perf'],
    },
    {
      id: 'accessibility',
      label: 'Accessibility',
      status: 'pass',
      summary: '0 violations above the allowed severity.',
      tags: ['a11y'],
    },
  ],
};

