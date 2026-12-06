/**
 * Rules as data (workspace principle). Only maxPruefungsfaecher is a user requirement; the Dan
 * range is a placeholder until the current DTU Prüfungsordnung is transcribed (see CLAUDE.md).
 */
export const rules = {
  /** user requirement 2026-12-06: any number of subjects, at most 5 flagged as examination subjects */
  maxPruefungsfaecher: 5,
  minDan: 1,
  maxDan: 9,
} as const;
