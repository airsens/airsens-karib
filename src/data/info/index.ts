import type { InfoEntry } from './types';
import { dashboardInfo } from './dashboard';
import { shellInfo } from './shell';
import { aircraftInfo } from './aircraft';
import { logFlightInfo } from './logflight';
import { componentsInfo } from './components';
import { tablesInfo } from './tables';
import { reliabilityInfo } from './reliability';
import { workOrdersInfo } from './workorders';
import { engineeringInfo } from './engineering';
import { adminInfo } from './admin';
import { formsInfo } from './forms';

export type { InfoEntry };

/**
 * Every (i) explanation in the app, merged into one lookup.
 * Each page has its own file in this folder; add a new page by importing it here.
 */
export const INFO: Record<string, InfoEntry> = {
  ...shellInfo,
  ...dashboardInfo,
  ...aircraftInfo,
  ...logFlightInfo,
  ...componentsInfo,
  ...tablesInfo,
  ...reliabilityInfo,
  ...workOrdersInfo,
  ...engineeringInfo,
  ...adminInfo,
  ...formsInfo,
};
