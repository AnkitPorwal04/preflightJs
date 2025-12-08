"use client";
import { AlertTriangle, CheckCircle2, Clock8, XCircle } from 'lucide-react';
import type { Snapshot, Status } from '@/types/check';

export function OverviewPanels({ snapshot }: { snapshot: Snapshot }) {
  const counts = snapshot.checks.reduce(
    (acc, check) => {
      acc[check.status] += 1;
      return acc;
    },
    { pass: 0, warn: 0, fail: 0, skipped: 0 } as Record<Status, number>,
  );

  const total = snapshot.checks.length || 1;
  const passRate = Math.round((counts.pass / total) * 100);

  const statusBreakdown = [
    {
      status: 'pass',
      label: 'Passing gates',
      icon: CheckCircle2,
      accent: 'text-emerald-300 bg-emerald-400/15',
      value: counts.pass,
    },
    {
      status: 'warn',
      label: 'Warnings',
      icon: AlertTriangle,
      accent: 'text-warn bg-warn/15',
      value: counts.warn,
    },
    {
      status: 'fail',
      label: 'Blocking failures',
      icon: XCircle,
      accent: 'text-fail bg-fail/15',
      value: counts.fail,
    },
    {
      status: 'skipped',
      label: 'Skipped',
      icon: Clock8,
      accent: 'text-white/70 bg-white/5',
      value: counts.skipped,
    },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
      <div className="rounded-[28px] border border-white/10 bg-white/5 p-6 shadow-lg shadow-black/40 backdrop-blur">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-white/50">Deployment health</p>
            <div className="mt-2 flex items-end gap-3">
              <span className="text-5xl font-semibold text-white">{passRate}%</span>
              <span className="text-sm text-white/60">passing checks</span>
            </div>
            <p className="mt-2 text-sm text-white/70">{counts.fail} blocking | {counts.warn} warnings</p>
          </div>
          <div className="w-full max-w-xs">
            <div className="h-2 w-full rounded-full bg-white/10">
              <div className="h-full rounded-full bg-gradient-to-r from-accent via-emerald-300 to-emerald-200" style={{ width: `${passRate}%` }} />
            </div>
            <p className="mt-2 text-xs uppercase tracking-[0.35em] text-white/50">Stability score</p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {statusBreakdown.map(({ status, label, icon: Icon, accent, value }) => (
            <div key={status} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-background/40 p-4">
              <span className={`rounded-2xl ${accent} p-2`}>
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs uppercase tracking-[0.35em] text-white/50">{label}</p>
                <p className="text-2xl font-semibold text-white">{value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-[28px] border border-white/10 bg-gradient-to-b from-white/10 to-white/5 p-6 shadow-lg shadow-black/40 backdrop-blur">
        <p className="text-xs uppercase tracking-[0.4em] text-white/50">Next control points</p>
        <div className="mt-4 space-y-4 text-sm text-white/80">
          <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
            <p className="text-white/60">Next rerun window</p>
            <p className="text-lg font-semibold text-white">16:00 UTC</p>
            <p className="text-xs uppercase tracking-[0.35em] text-white/40">Auto-triggered nightly</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-black/15 p-4">
            <p className="text-white/60">Owner</p>
            <p className="text-lg font-semibold text-white">Release squad</p>
            <p className="text-xs uppercase tracking-[0.35em] text-white/40">QA + DevX</p>
          </div>
        </div>
      </div>
    </div>
  );
}

