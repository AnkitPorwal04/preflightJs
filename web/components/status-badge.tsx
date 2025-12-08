"use client";
import { twMerge } from 'tailwind-merge';
import type { Status } from '@/types/check';

const statusMap: Record<
  Status,
  {
    label: string;
    className: string;
  }
> = {
  pass: { label: 'Pass', className: 'bg-green-500/20 text-green-200 border border-green-400/50' },
  warn: { label: 'Warn', className: 'bg-warn/20 text-warn border border-warn/50' },
  fail: { label: 'Fail', className: 'bg-fail/20 text-fail border border-fail/60' },
  skipped: { label: 'Skipped', className: 'bg-gray-500/20 text-gray-300 border border-gray-600/60' },
};

export function StatusBadge({ status }: { status: Status }) {
  const { label, className } = statusMap[status];
  return (
    <span
      className={twMerge(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide',
        className,
      )}
    >
      {label}
    </span>
  );
}

