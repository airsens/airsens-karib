/** One explanation shown by an (i) icon. Written in plain words, for a first-time user. */
export interface InfoEntry {
  /** Short heading shown at the top of the panel. */
  title: string;
  /** What this thing is. */
  what: string;
  /** What the person should be looking at / expecting to see. */
  see?: string;
  /** Where the number or content comes from (how it is worked out). */
  how?: string;
  /** Optional small-print line at the bottom (limits, sample data, etc.). */
  note?: string;
}
