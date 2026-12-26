export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

export interface MantelNote {
  step: 1 | 2 | 3;
  title: string;
  body: string;
  tiltClass: string;
}

export interface LedgerStat {
  label: string;
  value: number | string;
  caption: string;
}

export interface BrassCountdownProps {
  /** ISO timestamp or target date anchored to Eastern Time (e.g. '2026-12-25T00:00:00-05:00') */
  targetIso?: string;
}

export interface MantelNotesProps {
  notes?: readonly MantelNote[];
}

export interface ChalkboardLedgerProps {
  stats?: readonly LedgerStat[];
}
