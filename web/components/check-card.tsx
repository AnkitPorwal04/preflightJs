"use client";
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';
import type { CheckEntry } from '@/types/check';
import { StatusBadge } from './status-badge';

const iconMap: Record<CheckEntry['status'], React.ComponentType<{ className?: string }>> = {
  pass: CheckCircle2,
  warn: AlertTriangle,
  fail: XCircle,
  skipped: Info,
};

export function CheckCard({ check }: { check: CheckEntry }) {
  const Icon = iconMap[check.status];
  const accents: Record<CheckEntry['status'], string> = {
    pass: 'from-emerald-400/50 via-emerald-500/10 to-transparent border-emerald-300/30',
    warn: 'from-warn/70 via-warn/15 to-transparent border-warn/40',
    fail: 'from-fail/70 via-fail/20 to-transparent border-fail/40',
    skipped: 'from-white/30 via-white/5 to-transparent border-white/15',
  };

  return (
    <div className="group relative">
      <div className={`absolute inset-0 rounded-[28px] border bg-gradient-to-br ${accents[check.status]} opacity-60 transition-all duration-300 group-hover:opacity-100`} />
      <div className="relative flex h-full flex-col gap-4 overflow-hidden rounded-[28px] border border-white/10 bg-white/5 p-5 backdrop-blur transition-all duration-300 group-hover:border-white/30">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="rounded-2xl bg-background/50 p-3">
              <Icon className="h-5 w-5 text-accent" />
            </span>
            <div>
              <p className="text-xs uppercase tracking-[0.45em] text-white/50">{check.id}</p>
              <h3 className="text-xl font-semibold text-white">{check.label}</h3>
            </div>
          </div>
          <StatusBadge status={check.status} />
        </div>

        <p className="text-base text-white/80">{check.summary}</p>
        {check.details && (
          <div className="rounded-2xl border border-white/5 bg-background/60 p-3 text-sm text-white/70">
            {check.details}
          </div>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 text-xs text-white/60">
          {check.tags && check.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {check.tags.map((tag) => (
                <span key={tag} className="rounded-full bg-white/10 px-2 py-1 text-[0.65rem] uppercase tracking-[0.25em] text-white/70">
                  {tag}
                </span>
              ))}
            </div>
          )}
          <span className="text-[0.7rem] uppercase tracking-[0.4em] text-white/50">Status updated</span>
        </div>
      </div>
    </div>
  );
}

