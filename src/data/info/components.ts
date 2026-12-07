import type { InfoEntry } from './types';

/** Components page (/components) and Fleet Planning page (/planning). */
export const componentsInfo: Record<string, InfoEntry> = {
  'comp.page': {
    title: 'Component Management',
    what: 'A list of the parts fitted to an aircraft, with how much life each one has used. Think of the engine as a big part with smaller parts inside it.',
    see: 'Pick an aircraft at the top and the table shows its parts. Big assemblies sit at the left and the parts inside them are tucked under them.',
    how: 'Taken from the component records. Every time a flight is logged, its hours are added to the installed parts, which is how the life bars move on their own.',
  },
  'comp.picker': {
    title: 'Aircraft picker',
    what: 'Chooses which aircraft\'s parts you are looking at.',
    see: 'A list of all your aircraft, registration then model. Changing it also closes any expanded rows.',
    how: 'The table below is filtered to the aircraft you pick.',
  },
  'comp.col.name': {
    title: 'Component',
    what: 'The name of the part or assembly.',
    see: 'A small arrow means there are parts inside it. Click the small arrow to open or close them. Click the row itself to see the details of that part. Parts inside are shown a little further to the right, like folders in a file list.',
    how: 'The nesting comes from each part being linked to the assembly it belongs to.',
  },
  'comp.col.pn': {
    title: 'Part No.',
    what: 'The manufacturer\'s part number. It is the code used to order or identify that exact type of part.',
    see: 'A code in grey.',
    how: 'Taken from the component record.',
  },
  'comp.col.sn': {
    title: 'Serial',
    what: 'The serial number of this one physical part. Two parts can share a part number, but each has its own serial number.',
    see: 'A code in grey.',
    how: 'Taken from the component record.',
  },
  'comp.col.pos': {
    title: 'Position',
    what: 'Where on the aircraft this part is fitted, for example engine 1 or the left wing.',
    see: 'A short label.',
    how: 'Taken from the component record.',
  },
  'comp.col.life': {
    title: 'Life / Overhaul',
    what: 'How much of the part\'s allowed life is used up. Some parts have a hard life limit and must be thrown away at that point. Others have a time between overhauls (TBO) and are sent for overhaul when they reach it.',
    see: 'A bar and a line of text such as 3,200 / 6,000 h. The bar is cyan at first, turns amber above 65% used and red above 85% used. A part with no limit shows ∞.',
    how: 'If the part has a life limit, AirSENS uses the hours since new against that limit. If not, it uses the hours since the last overhaul against the TBO. The bar is hours used divided by the limit.',
  },
  'comp.col.status': {
    title: 'Status',
    what: 'The condition label for the part.',
    see: 'A coloured tag, using the same colours as the aircraft status.',
    how: 'Taken from the component record.',
  },
  'comp.install': {
    title: 'Install Component',
    what: 'The button for recording a part being fitted to an aircraft.',
    see: 'A side panel with a form. It is greyed out if you only have view access.',
    how: 'The new part appears in the table at once and starts collecting hours from every flight you log. To take a part off, click its row and press Remove from aircraft.',
  },

  /* ---------------- Fleet Planning ---------------- */
  'plan.page': {
    title: 'Fleet Planning',
    what: 'A look ahead. It shows which aircraft are due for their next maintenance check over the coming weeks, so you can plan hangar space, people and parts before it becomes urgent.',
    see: 'A timeline. Each aircraft is a row, and its next check appears as a coloured bar placed along the time scale. Bars on the left are due soonest.',
    how: 'AirSENS takes the due date of each aircraft\'s next check and works out how many days from today that is.',
  },
  'plan.horizon': {
    title: '30 / 60 / 90 days',
    what: 'How far ahead you want to look.',
    see: 'The highlighted button is active. 30 days gives a close-up. 90 days gives the bigger picture.',
    how: 'Only aircraft whose next check falls inside the chosen window are shown, plus any that are already overdue.',
  },
  'plan.forecast': {
    title: 'Maintenance Forecast',
    what: 'The timeline itself. It is a calendar laid out as a ruler, with each aircraft\'s next check marked on it.',
    see: 'The tag on the right says how many events are listed. The ruler across the top shows days from today, +0d, +15d, +30d and so on.',
    how: 'The events are the aircraft whose next check is within the window you chose, ordered with the soonest first. An aircraft whose next check is further away than the window is left out.',
  },
  'plan.bar': {
    title: 'Aircraft rows and bars',
    what: 'Each row is one aircraft. The bar shows what check it is due for and when.',
    see: 'The bar says the name of the check and how many days away it is (+12d) or how late it is (5d overdue). Red means overdue or the aircraft is grounded (AOG). Amber means due in 14 days or less. Cyan means it is not urgent yet. An overdue aircraft sits at the far left edge.',
    how: 'Days away = the due date of its next check minus today. The bar\'s position is those days divided by the window you picked. The faint vertical lines are 15 days apart.',
  },
};
