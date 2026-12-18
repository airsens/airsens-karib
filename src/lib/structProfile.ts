// ============================================================
// AirSENS — structural usage profile helpers
// Turns logged flights, hard landings, environment and repairs
// into the inputs the Structural Fatigue Index needs, per aircraft.
// ============================================================
import type { Aircraft, FlightLog, EnvCategory, StructProfile, StructSettings } from '../data/types';
import { computeSFI } from './structural';
import type { StructuralRepair } from './structural';

export const ENV_LABELS: Record<EnvCategory, string> = {
  coastal: 'Coastal', desert: 'Desert', humid: 'High humidity', cold: 'Cold / arctic', mixed: 'Mixed',
};
export const ENV_HELP: Record<EnvCategory, string> = {
  coastal: 'Salt air close to the sea',
  desert: 'Heat, sand and dust',
  humid: 'Tropical or very damp air',
  cold: 'Very cold regions, freezing and de-icing',
  mixed: 'A bit of everything, or it changes with the season',
};
// Proposed starting values. Promise Benebo to confirm.
export const DEFAULT_ENV_SEVERITY: Record<EnvCategory, number> = { coastal: 4, humid: 5, cold: 5, desert: 3, mixed: 3 };
export const DEFAULT_SHORT_HAUL_MAX_HOURS = 3;
export const DEFAULT_LONG_HAUL_MAX_HOURS = 6;

export const defaultProfile = (): StructProfile => ({ environment: 'mixed', priorHardLandings: 0 });
export const defaultSettings = (): StructSettings => ({
  shortHaulMaxHours: DEFAULT_SHORT_HAUL_MAX_HOURS,
  longHaulMaxHours: DEFAULT_LONG_HAUL_MAX_HOURS,
  envSeverity: { ...DEFAULT_ENV_SEVERITY },
});

export type HaulClass = 'short' | 'long' | 'ultra';
export const HAUL_LABELS: Record<HaulClass, string> = { short: 'Short haul', long: 'Long haul', ultra: 'Ultra long haul' };

export interface FlightProfile {
  hasData: boolean;
  entries: number;          // flight log entries
  sectors: number;          // take-offs and landings
  sectorsBy: Record<HaulClass, number>;
  hoursBy: Record<HaulClass, number>;
  pctBy: Record<HaulClass, number>;   // share of sectors, adds up to 100
  avgSectorHours: number;
  hardLandings: number;     // flights flagged as hard landing
}

/** Sector length = block hours divided by landings. Up to the short limit is short haul, up to the long limit is long haul, above that is ultra long haul. */
export function classifySector(blockHours: number, cycles: number, shortMax: number, longMax: number): HaulClass {
  const len = blockHours / Math.max(1, cycles || 1);
  return len <= shortMax ? 'short' : len <= longMax ? 'long' : 'ultra';
}

export function flightProfile(logs: FlightLog[], shortMax: number, longMax: number): FlightProfile {
  const sectorsBy = { short: 0, long: 0, ultra: 0 }, hoursBy = { short: 0, long: 0, ultra: 0 };
  let sectors = 0, hours = 0, hard = 0;
  logs.forEach(f => {
    const n = Math.max(1, f.cycles || 1);
    const c = classifySector(f.blockHours, f.cycles, shortMax, longMax);
    sectorsBy[c] += n; hoursBy[c] += f.blockHours; sectors += n; hours += f.blockHours;
    if (f.hardLanding) hard += 1;
  });
  const sh = sectors ? Math.round((sectorsBy.short / sectors) * 100) : 0;
  const lo = sectors ? Math.round((sectorsBy.long / sectors) * 100) : 0;
  const pctBy = { short: sh, long: lo, ultra: sectors ? Math.max(0, 100 - sh - lo) : 0 };
  return {
    hasData: logs.length > 0, entries: logs.length, sectors, sectorsBy,
    hoursBy: { short: +hoursBy.short.toFixed(1), long: +hoursBy.long.toFixed(1), ultra: +hoursBy.ultra.toFixed(1) },
    pctBy, avgSectorHours: sectors ? +(hours / sectors).toFixed(2) : 0, hardLandings: hard,
  };
}

/** Settings saved by an earlier version may lack newer fields. Fill the gaps from the defaults. */
export function normSettings(s: Partial<StructSettings> | undefined): StructSettings {
  const d = defaultSettings();
  return { ...d, ...(s ?? {}), envSeverity: { ...d.envSeverity, ...(s?.envSeverity ?? {}) } };
}

/** Everything the Structural page and the fleet table need for one aircraft. */
export function structuralSnapshot(
  ac: Aircraft, repairs: StructuralRepair[], profile: StructProfile, settings: StructSettings, logs: FlightLog[],
) {
  settings = normSettings(settings);
  const fp = flightProfile(logs, settings.shortHaulMaxHours, settings.longHaulMaxHours);
  const hardLandings = profile.priorHardLandings + fp.hardLandings;
  const envSeverity = settings.envSeverity[profile.environment];
  const sfi = computeSFI({
    totalCycles: ac.totalCycles, totalFlightHours: ac.totalHours, repairs,
    envSeverity, hardLandingCount: hardLandings, pressureCycles: ac.totalCycles,
  });
  return { fp, hardLandings, envSeverity, sfi };
}
