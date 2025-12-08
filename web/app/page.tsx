import { ArrowUpRight, FileJson, Share2, Sparkles, TerminalSquare, Workflow } from 'lucide-react';
import { sampleSnapshot } from '@/lib/sample';
import { CheckCard } from '@/components/check-card';
import { OverviewPanels } from '@/components/overview-panels';
import { SnapshotHeader } from '@/components/snapshot-header';
import type { ReactNode } from 'react';

export default function Page() {
  const snapshot = sampleSnapshot;
  const failing = snapshot.checks.filter((check) => check.status === 'fail').length;
  const warnings = snapshot.checks.filter((check) => check.status === 'warn').length;
  const counts = snapshot.checks.length;
  const passRate = Math.round(((counts - failing - warnings) / Math.max(counts, 1)) * 100);
  const nonPassingChecks = snapshot.checks.filter((check) => check.status !== 'pass');

  const quickActions = [
    {
      title: 'Re-run preflight',
      description: 'Trigger `npm run preflight` in CI to refresh this board.',
      icon: <TerminalSquare className="h-5 w-5 text-accent" />,
    },
    {
      title: 'Sync artefacts',
      description: 'Upload `.preflight/report.json` for a new visualization.',
      icon: <FileJson className="h-5 w-5 text-accent" />,
    },
    {
      title: 'Share with stakeholders',
      description: 'Distribute the hosted snapshot before approvals.',
      icon: <Share2 className="h-5 w-5 text-accent" />,
    },
  ];

  const workflowSteps = [
    {
      title: 'Run the suite',
      detail: 'From repo root run `npm run preflight -- --config preflight.config.json`.',
      icon: <TerminalSquare className="h-5 w-5 text-accent" />,
    },
    {
      title: 'Drop reports in web app',
      detail: 'Copy the generated `report.json` (and markdown) into `/web/public`.',
      icon: <FileJson className="h-5 w-5 text-accent" />,
    },
    {
      title: 'Publish & review',
      detail: 'Deploy the Next.js app (Vercel/Netlify) and share the link with QA + PM.',
      icon: <Share2 className="h-5 w-5 text-accent" />,
    },
  ];

  const automationIdeas = [
    'Hook the CLI to a GitHub Action that drops artifacts into object storage.',
    'Expose an API route inside the Next.js app that calls `runPreflight` on demand.',
    'Post the Markdown summary as a PR comment for quick triage.',
  ];

  return (
    <main className="relative overflow-hidden py-16">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4">
        <section>
          <SnapshotHeader snapshot={snapshot} />
        </section>

        <section className="rounded-[32px] border border-white/10 bg-white/5 p-6 shadow-lg shadow-black/50 backdrop-blur">
          <p className="text-xs uppercase tracking-[0.4em] text-white/50">Release readiness</p>
          <h3 className="mt-2 text-3xl font-semibold text-white">{passRate}% confident</h3>
          <p className="mt-1 text-sm text-white/70">
            {failing} blocking checks · {warnings} warnings · {counts} total gates
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <ActionButton label="Download JSON" href="/.preflight/report.json" />
            <ActionButton label="View markdown report" href="/.preflight/report.md" variant="secondary" />
          </div>
          <div className="mt-6 space-y-4 text-sm text-white/75">
            {quickActions.map((action) => (
              <div key={action.title} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-background/40 p-3">
                <span className="rounded-2xl bg-black/40 p-2">{action.icon}</span>
                <div>
                  <p className="font-semibold text-white">{action.title}</p>
                  <p className="text-white/60">{action.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <OverviewPanels snapshot={snapshot} />

        <section className="grid gap-6 xl:grid-cols-[2fr,1fr]">
          <div className="rounded-[32px] border border-white/10 bg-white/5 p-6 shadow-lg shadow-black/50 backdrop-blur">
            <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.4em] text-white/50">Gate results</p>
                <h2 className="text-3xl font-semibold text-white">Automated sanity checks</h2>
                <p className="text-white/70">
                  {snapshot.checks.length} checks ran.{' '}
                  {failing === 0 ? 'You are clear to deploy.' : `${failing} blocking issues require attention.`}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs uppercase tracking-[0.4em] text-white/50">
                <span className="rounded-full border border-white/10 px-3 py-1">Build</span>
                <span className="rounded-full border border-white/10 px-3 py-1">Runtime</span>
                <span className="rounded-full border border-white/10 px-3 py-1">UX</span>
              </div>
            </header>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {snapshot.checks.map((check) => (
                <CheckCard key={check.id} check={check} />
              ))}
            </div>
          </div>

          <div className="flex h-full flex-col gap-6">
            <div className="rounded-[32px] border border-white/10 bg-gradient-to-b from-white/15 to-white/5 p-6 text-white shadow-lg shadow-black/50 backdrop-blur">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.4em] text-white/60">Focus items</p>
                  <h3 className="text-2xl font-semibold text-white">What to fix next</h3>
                </div>
                <Sparkles className="h-6 w-6 text-accent" />
              </div>
              <div className="mt-4 space-y-4">
                {nonPassingChecks.slice(0, 4).map((check) => (
                  <div key={check.id} className="rounded-2xl border border-white/10 bg-black/30 p-4">
                    <p className="text-sm uppercase tracking-[0.35em] text-white/50">{check.id}</p>
                    <p className="text-lg font-semibold text-white">{check.label}</p>
                    <p className="text-sm text-white/70">{check.summary}</p>
                  </div>
                ))}
                {nonPassingChecks.length === 0 && <p className="text-sm text-white/60">Nothing to triage right now.</p>}
              </div>
            </div>

            <div className="rounded-[32px] border border-white/10 bg-white/5 p-6 shadow-lg shadow-black/40 backdrop-blur">
              <div className="flex items-center gap-3 text-xs uppercase tracking-[0.4em] text-white/50">
                <Workflow className="h-5 w-5 text-accent" />
                Operating cadence
              </div>
              <ul className="mt-4 space-y-3 text-sm text-white/70">
                <li>✅ Smoke routes covered hourly with Playwright.</li>
                <li>⚠️ Lighthouse regression triggered this morning.</li>
                <li>📦 Bundle baseline last updated yesterday.</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          {workflowSteps.map((step) => (
            <div key={step.title} className="rounded-[28px] border border-white/10 bg-white/5 p-5 text-white shadow-lg shadow-black/40 backdrop-blur">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/30 px-3 py-1 text-xs uppercase tracking-[0.35em] text-white/60">
                {step.icon}
                Step
              </div>
              <h4 className="text-xl font-semibold">{step.title}</h4>
              <p className="mt-2 text-sm text-white/70">{step.detail}</p>
            </div>
          ))}
        </section>

        <section className="rounded-[32px] border border-white/10 bg-gradient-to-br from-black/40 to-black/20 p-6 text-white shadow-lg shadow-black/50 backdrop-blur">
          <h3 className="text-2xl font-semibold">Automation ideas</h3>
          <p className="mt-1 text-sm text-white/70">Scale this dashboard across environments.</p>
          <ul className="mt-4 space-y-3 text-white/75">
            {automationIdeas.map((idea) => (
              <li key={idea} className="flex items-start gap-3">
                <span className="mt-1 h-2 w-2 rounded-full bg-accent" />
                {idea}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}

function ActionButton({
  label,
  href,
  variant = 'primary',
  icon = <ArrowUpRight className="h-4 w-4" />,
}: {
  label: string;
  href: string;
  variant?: 'primary' | 'secondary';
  icon?: ReactNode;
}) {
  const base = 'inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold border transition';
  const styles =
    variant === 'primary'
      ? 'bg-accent text-black border-transparent hover:bg-emerald-300'
      : 'bg-transparent text-white border-white/30 hover:border-white/60';
  return (
    <a className={`${base} ${styles}`} href={href}>
      {label}
      {icon}
    </a>
  );
}

