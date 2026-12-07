import type { InfoEntry } from './types';

/** Reliability Analysis page. */
export const reliabilityInfo: Record<string, InfoEntry> = {
  'rel.page': {
    title: 'Reliability Analysis',
    what: 'This page answers one question: how dependable is my fleet, and where are the problems? It looks back over faults and flights to spot patterns.',
    see: 'Four number cards, two charts side by side (defects by system and defect trend), and a bar chart of how long each kind of part lasts. The two buttons at the top export everything to Excel (CSV) or a PDF report.',
    how: 'Everything is worked out from the defects, flights and components already in AirSENS.',
  },
  'rel.kpi.dispatch': {
    title: 'Dispatch Reliability',
    what: 'How often your aircraft go out without a serious fault getting in the way. A higher percentage is better.',
    see: 'A percentage close to 100%.',
    how: 'AirSENS looks at the last 90 days of flying, counted back from the most recent flight logged. It takes the Critical defects raised in that window, divides by the flights logged in that window, and subtracts the result from 1. So 2 critical defects over 100 flights gives 98%.',
    note: 'A Critical defect still counts after it is closed, because it did disrupt flying in that period. The small line under the number shows the date the 90 days run up to. If no flights are logged, the card shows n/a.',
  },
  'rel.kpi.open': {
    title: 'Open Defects',
    what: 'Faults reported on your aircraft that are not closed yet.',
    see: 'A count across the whole fleet.',
    how: 'Counted from the defects people have raised: everything that is not closed.',
  },
  'rel.kpi.critical': {
    title: 'Critical Defects',
    what: 'The open faults that were rated Critical, the most serious level.',
    see: 'A count. These need action.',
    how: 'Counted from the defects that are not closed and have severity Critical.',
  },
  'rel.kpi.components': {
    title: 'Tracked Components',
    what: 'How many parts AirSENS is keeping life records for.',
    see: 'A count of parts across the whole fleet.',
    how: 'AirSENS counts every component on the Components page for all aircraft.',
  },
  'rel.ata': {
    title: 'Defects by ATA Chapter',
    what: 'Which aircraft systems give you the most trouble. ATA chapters are the standard numbers for systems, for example 21 Air Conditioning, 32 Landing Gear and 72 Engine.',
    see: 'One bar per chapter, with the tallest on the left. A tall bar means a system that keeps going wrong. Hover to see the exact count.',
    how: 'AirSENS counts every defect on record (open and closed) by its ATA chapter.',
  },
  'rel.trend': {
    title: 'Defect Trend',
    what: 'Whether faults are being raised more or less often as the month goes on.',
    see: 'A line with five points, W1 to W5. A rising line means more faults.',
    how: 'AirSENS looks at the day of the month each defect was raised. Days 1 to 7 are W1, 8 to 14 are W2, and so on up to W5.',
    note: 'It groups by day of the month, not by calendar week, and it mixes all months together.',
  },
  'rel.mtbur': {
    title: 'MTBUR by Component Family (hours)',
    what: 'MTBUR means Mean Time Between Unscheduled Removals, the average time a part runs before it has to be taken off unexpectedly. A longer bar means a more dependable part.',
    see: 'A horizontal bar for each type of part, longest at the top. It shows the top 8.',
    how: 'This is a simple stand-in. For each type of part, AirSENS adds up the hours since overhaul across all aircraft and divides by how many of that part there are.',
    note: 'It does not yet use real removal records, so treat it as a rough guide.',
  },
};
