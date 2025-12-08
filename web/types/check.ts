export type Status = 'pass' | 'warn' | 'fail' | 'skipped';

export interface CheckEntry {
  id: string;
  label: string;
  status: Status;
  summary: string;
  details?: string;
  artifacts?: string[];
  tags?: string[];
}

export interface Snapshot {
  takenAt: string;
  releaseName: string;
  commitSha: string;
  checks: CheckEntry[];
}

