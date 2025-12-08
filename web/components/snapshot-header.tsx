"use client";
import { Activity, AlarmClock, Clock3, GitCommit, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { Snapshot } from '@/types/check';

export function SnapshotHeader({ snapshot }: { snapshot: Snapshot }) {
  const formattedTimestamp = formatSnapshotTimestamp(snapshot.takenAt);
  const failingCount = snapshot.checks.filter((check) => check.status === 'fail').length;
  const warningCount = snapshot.checks.filter((check) => check.status === 'warn').length;

  return (
    <div className="relative overflow-hidden rounded-[32px] border border-white/10 bg-gradient-to-br from-[#121528] via-[#0b0d18] to-[#05060b] p-8 shadow-[0_40px_100px_rgba(7,8,17,0.8)]">
      <div className="pointer-events-none absolute inset-0 opacity-60">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(93,228,199,0.18),transparent_45%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,_rgba(94,96,255,0.25),transparent_55%)]" />
      </div>

      <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1 text-xs uppercase tracking-[0.35em] text-white/60">
            Release window
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          </div>
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-white/50">Preflight snapshot</p>
            <h1 className="mt-1 text-4xl font-semibold text-white lg:text-5xl">{snapshot.releaseName}</h1>
            <p className="mt-2 max-w-xl text-base text-white/70">
              Every gate below must pass before the pre-production deployment locks. Keep the board green.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <StatusChip icon={<ShieldCheck className="h-4 w-4 text-emerald-300" />} label="Passing" value={`${snapshot.checks.length - failingCount - warningCount} gates`} />
            <StatusChip icon={<ShieldAlert className="h-4 w-4 text-amber-300" />} label="Warnings" value={`${warningCount} checks`} tone="warn" />
            <StatusChip icon={<AlarmClock className="h-4 w-4 text-rose-300" />} label="Blocking" value={`${failingCount} checks`} tone="critical" />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-3 lg:flex lg:min-w-[380px] lg:flex-col">
          <InfoPill icon={<Clock3 className="h-4 w-4 text-accent" />} title="Snapshot" value={formattedTimestamp} />
          <InfoPill icon={<GitCommit className="h-4 w-4 text-accent" />} title="Commit" value={snapshot.commitSha} />
          <InfoPill icon={<Activity className="h-4 w-4 text-accent" />} title="Checks" value={snapshot.checks.length} />
        </div>
      </div>
    </div>
  );
}

function InfoPill({ icon, title, value }: { icon: React.ReactNode; title: string; value: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/80 backdrop-blur">
      <div className="flex items-center gap-2 text-white/60">
        {icon}
        <span className="uppercase tracking-widest">{title}</span>
      </div>
      <p className="mt-1 text-lg font-semibold text-white">{value}</p>
    </div>
  );
}

function StatusChip({
  icon,
  label,
  value,
  tone = 'default',
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tone?: 'default' | 'warn' | 'critical';
}) {
  const classes = {
    default: 'border-white/15 bg-white/[0.04]',
    warn: 'border-warn/40 bg-warn/15',
    critical: 'border-fail/40 bg-fail/15',
  }[tone];

  return (
    <div className={`flex items-center gap-3 rounded-full border px-4 py-2 text-sm text-white/80 ${classes}`}>
      {icon}
      <div className="flex flex-col leading-tight">
        <span className="text-[0.7rem] uppercase tracking-[0.3em] text-white/60">{label}</span>
        <span className="font-semibold text-white">{value}</span>
      </div>
    </div>
  );
}

function formatSnapshotTimestamp(value: string) {
  try {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
      timeZone: 'UTC',
    }).format(new Date(value));
  } catch {
    return value;
  }
}

