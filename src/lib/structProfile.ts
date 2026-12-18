// ============================================================
// AirSENS — structural usage profile helpers
// Turns logged flights, hard landings, environment and repairs
// into the inputs the Structural Fatigue Index needs, per aircraft.
// ============================================================
import type { Aircraft, FlightLog, EnvCategory, StructProfile, StructSettings } from '../data/types';
import { computeSFI } from './structural';
import type { StructuralRepair } from './structural';

export const ENV_LABELS: Record<EnvCategory, string> = {
  coastal: 'Coastal', desert: 'Desert', humid: 'High humidity', mixed: 'Mixed',
};
export const ENV_HELP: Record<EnvCategory, string> = {
  coastal: 'Salt air close to the sea',
  desert: 'Heat, sand and dust',
  humid: 'Tropical or very damp air',
  mixed: 'A bit of everything, or it changes with the season',
};
// Proposed starting values. Promise Benebo to confirm.
export const DEFAULT_ENV_SEVERITY: Record<EnvCategory, number> = { coastal: 4, humid: 4, desert: 3, mixed: 3 };
export const DEFAULT_SHORT_HAUL_MAX_HOURS = 3;

export const defaultProfile = (): StructProfile => ({ environment: 'mixed', priorHardLandings: 0 });
export const defaultSettings = (): StructSettings => ({
  shortHaulMaxHours: DEFAULT_SHORT_HAUL_MAX_HOURS,
  envSeverity: { ...DEFAULT_ENV_SEVERITY },
});

export interface FlightProfile {
  hasData: boolean;
  entries: number;          // flight log entries
  sectors: number;          // take-offs and landings
  shortSectors: number;
  longSectors: number;
  shortPct: number;         // share of sectors, 0-100
  longPct: number;
  shortHours: number;
  longHours: number;
  avgSectorHours: number;
  hardLandings: number;     // flights flagged as hard landing
}

/** A log entry's sector length is block hours divided by landings. At or under the limit = short haul. */
export function flightProfile(logs: FlightLog[], shortMaxHours: number): FlightProfile {
  let sectors = 0, shortS = 0, longS = 0, shortH = 0, longH = 0, hard = 0, hours = 0;
  logs.forEach(f => {
    const n = Math.max(1, f.cycles || 1);
    const len = f.blockHours / n;
    sectors += n; hours += f.blockHours;
    if (len <= shortMaxHours) { shortS += n; shortH += f.blockHours; } else { longS += n; longH += f.blockHours; }
    if (f.hardLanding) hard += 1;
  });
  const pct = (x: number) => (sectors ? Math.round((x / sectors) * 100) : 0);
  return {
    hasData: logs.length > 0, entries: logs.length, sectors,
    shortSectors: shortS, longSectors: longS,
    shortPct: pct(shortS), longPct: sectors ? 100 - pct(shortS) : 0,
    shortHours: +shortH.toFixed(1), longHours: +longH.toFixed(1),
    avgSectorHours: sectors ? +(hours / sectors).toFixed(2) : 0,
    hardLandings: hard,
  };
}

export function classifySector(blockHours: number, cycles: number, shortMaxHours: number): 'short' | 'long' {
  return blockHours / Math.max(1, cycles || 1) <= shortMaxHours ? 'short' : 'long';
}

/** Everything the Structural page and the fleet table need for one aircraft. */
export function structuralSnapshot(
  ac: Aircraft, repairs: StructuralRepair[], profile: StructProfile, settings: StructSettings, logs: FlightLog[],
) {
  const fp = flightProfile(logs, settings.shortHaulMaxHours);
  const hardLandings = profile.priorHardLandings + fp.hardLandings;
  const envSeverity = settings.envSeverity[profile.environment];
  const sfi = computeSFI({
    totalCycles: ac.totalCycles, totalFlightHours: ac.totalHours, repairs,
    envSeverity, hardLandingCount: hardLandings, pressureCycles: ac.totalCycles,
  });
  return { fp, hardLandings, envSeverity, sfi };
}
