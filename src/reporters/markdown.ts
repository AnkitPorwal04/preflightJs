import fs from 'node:fs/promises';
import path from 'node:path';
import type { CheckResult } from '../types.js';

function statusEmoji(status: CheckResult['status']) {
  switch (status) {
    case 'pass':
      return '✅';
    case 'fail':
      return '❌';
    case 'warn':
      return '⚠️';
    case 'skipped':
    default:
      return '⏭️';
  }
}

export async function writeMarkdownReport(results: CheckResult[], filePath: string) {
  const lines = [
    '# Preflight Report',
    '',
    `Generated at ${new Date().toISOString()}`,
    '',
    '| Status | Check | Summary |',
    '| --- | --- | --- |',
  ];

  for (const result of results) {
    lines.push(`| ${statusEmoji(result.status)} | ${result.label} | ${result.summary.replace(/\|/g, '\\|')} |`);
  }

  lines.push('', '## Details', '');
  for (const result of results) {
    lines.push(`### ${statusEmoji(result.status)} ${result.label}`, '', result.summary, '');
    if (result.details) {
      lines.push('```', result.details.trim(), '```', '');
    }
    if (result.artifacts && result.artifacts.length > 0) {
      lines.push('Artifacts:', ...result.artifacts.map((artifact) => `- ${artifact}`), '');
    }
  }

  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, lines.join('\n'));
}

