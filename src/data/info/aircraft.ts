import type { InfoEntry } from './types';

/** Aircraft page (/aircraft) and its side panel (drawer). */
export const aircraftInfo: Record<string, InfoEntry> = {
  'aircraft.page': {
    title: 'Aircraft Management',
    what: 'This is the master list of every aircraft you look after. If you want to know anything about one aeroplane, you start here.',
    see: 'A row for each aircraft with its registration, model, owner, base, hours, cycles, next check and status. Click any row and a side panel opens with the full detail for that aircraft.',
    how: 'Everything comes from the aircraft records inside AirSENS. When someone logs a flight or raises a defect, the numbers here move with it.',
  },
  'aircraft.filters': {
    title: 'Status filters',
    what: 'Quick buttons to narrow the list down to one kind of aircraft.',
    see: 'All shows everything. Airworthy, Due Soon, Overdue and AOG each show only the aircraft with that status. The highlighted button is the one you are using.',
    how: 'AirSENS simply hides every aircraft whose status does not match the button you pressed. Nothing is changed in your data.',
  },

  /* ---- table columns ---- */
  'aircraft.col.reg': {
    title: 'Registration',
    what: 'The aircraft\'s tail number, the identity painted on the aircraft and written on its papers. It is how everyone refers to that one aeroplane.',
    see: 'One registration per row. Click the row to open that aircraft\'s detail panel.',
    how: 'Taken from the aircraft record.',
  },
  'aircraft.col.model': {
    title: 'Model',
    what: 'The type of aircraft, such as its manufacturer model, with the variant shown in grey beside it.',
    see: 'The model first, then the variant in a softer colour.',
    how: 'Taken from the aircraft record.',
  },
  'aircraft.col.owner': {
    title: 'Owner',
    what: 'The company or person that owns the aircraft.',
    see: 'The owner\'s name. Useful when you manage aircraft for more than one customer.',
    how: 'Taken from the aircraft record.',
  },
  'aircraft.col.base': {
    title: 'Base',
    what: 'The airport where the aircraft normally lives and gets its maintenance.',
    see: 'A four-letter airport code (for example TNCM).',
    how: 'Taken from the aircraft record.',
  },
  'aircraft.col.hours': {
    title: 'Total Hrs',
    what: 'Total hours the airframe has flown since it was new. Think of it like the miles on a car\'s clock.',
    see: 'A running total. It only ever goes up.',
    how: 'Every time a flight is logged, its block hours are added to this number. Block hours means the time from leaving the gate to parking at the other end.',
  },
  'aircraft.col.cycles': {
    title: 'Cycles',
    what: 'How many take-off and landing pairs the aircraft has done. One take-off plus one landing is one cycle.',
    see: 'A running total. It only ever goes up. Some parts wear out by the number of cycles, not by hours, so this matters.',
    how: 'Every time a flight is logged, its cycles (landings) are added to this number.',
  },
  'aircraft.col.next': {
    title: 'Next Check',
    what: 'The next scheduled maintenance check this aircraft must go through, and the date it is due.',
    see: 'The name of the check, then the due date in grey. The earlier the date, the sooner the aircraft needs to be in the hangar.',
    how: 'Taken from the aircraft\'s record. The Fleet Planning page uses these same dates to draw its forecast.',
  },
  'aircraft.col.status': {
    title: 'Status',
    what: 'The quick health label for the aircraft.',
    see: 'Airworthy (green) means fit to fly. Due Soon (amber) means a check is coming up. Overdue (red) means a due date has passed. AOG (red) means Aircraft On Ground, so it cannot fly until something is fixed.',
    how: 'After every flight you log, AirSENS re-checks the aircraft\'s maintenance countdowns. If any task is past due the status becomes Overdue. If any task has less than 15% of its interval left it becomes Due Soon. Otherwise it is Airworthy. AOG is different: it is set when a safety-critical defect (MEL Category A) is raised, and it stays until the last open Category A defect is closed on the MEL page.',
  },

  /* ---- side panel (drawer) ---- */
  'aircraft.drawer': {
    title: 'Aircraft detail panel',
    what: 'Everything about one aircraft in one place, so you do not have to jump between pages.',
    see: 'From the top: the registration and status, two action buttons, four number tiles, then lists for Engines, Maintenance Program, Open Work Orders, Open Defects and Installed Components.',
    how: 'Each list is filtered to this aircraft only. Click the dark area outside the panel, or the X, to close it.',
  },
  'aircraft.act': {
    title: 'Log Flight / Raise Defect buttons',
    what: 'The two things you will do most often to an aircraft.',
    see: 'Log Flight / Hours opens the Electronic Tech Log so you can record a flight. Raise Defect opens a form to report a fault. A button is greyed out when your login does not have permission for it.',
    how: 'Permission comes from your role. Hover over a greyed-out button to see why it is locked.',
  },
  'aircraft.tile.hours': {
    title: 'Airframe Hours',
    what: 'Total hours this airframe has flown since new.',
    see: 'One running total that only goes up.',
    how: 'Block hours from every logged flight are added to it.',
  },
  'aircraft.tile.cycles': {
    title: 'Airframe Cycles',
    what: 'Total take-offs and landings this airframe has done.',
    see: 'One running total that only goes up.',
    how: 'Cycles from every logged flight are added to it.',
  },
  'aircraft.tile.util': {
    title: 'Daily Utilization',
    what: 'On a normal day, how many hours this aircraft flies. It shows how hard the aircraft is being worked.',
    see: 'A number of hours per day. A bigger number means a busier aircraft.',
    how: 'A fixed figure on the aircraft record. It does not change when you log flights, so treat it as the planned daily flying.',
  },
  'aircraft.tile.last': {
    title: 'Last Flight',
    what: 'The date of the aircraft\'s most recent flight.',
    see: 'A date. If it is very old, the aircraft has been sitting.',
    how: 'Set to the date of the flight each time you log one.',
  },
  'aircraft.engines': {
    title: 'Engines',
    what: 'The engines fitted to this aircraft right now.',
    see: 'One line per engine: its position (#1, #2 and so on), model, serial number, then hours and cycles in the format 1,200h / 800c.',
    how: 'Taken from the engine records. When you log a flight, the block hours and cycles are added to every engine on that aircraft.',
  },
  'aircraft.program': {
    title: 'Maintenance Program, Next Due',
    what: 'A countdown for each routine maintenance task on this aircraft. It tells you how much time, flying or calendar, is left before each task must be done again.',
    see: 'One line per task with how much is left, in hours, cycles or days, and a bar. A full bar means the task was only just done. As the bar empties the task gets closer. The bar turns amber when less than 15% is left and red when it is overdue, and the line then says OVERDUE. The most urgent task is listed first.',
    how: 'For hours tasks: (hours when last done + the interval) minus the aircraft\'s hours now. Cycles tasks work the same way using cycles. Calendar tasks count the days from the date last done plus the interval, to today. The bar is what is left divided by the full interval.',
    note: 'When a task drops below 15% left and has no open work order, AirSENS creates one automatically the next time a flight is logged.',
  },
  'aircraft.wos': {
    title: 'Open Work Orders',
    what: 'The maintenance jobs on this aircraft that are not finished yet.',
    see: 'Each job\'s number and title, with its priority on the right. AOG and High priority show in red. If you see "No open work orders", there is nothing outstanding.',
    how: 'Every work order for this aircraft whose stage is not Closed. Move a job to Closed on the Work Orders board and it drops off this list.',
  },
  'aircraft.defects': {
    title: 'Open Defects',
    what: 'Faults reported on this aircraft that have not been fixed and closed yet.',
    see: 'Each defect with its ATA chapter (the aircraft system it belongs to) and description. The tag on the right shows its MEL category, or its severity if it has no category.',
    how: 'Every defect for this aircraft that is not closed. A defect closes when someone presses Rectify on the MEL page.',
  },
  'aircraft.components': {
    title: 'Installed Components',
    what: 'Some of the parts currently fitted to this aircraft.',
    see: 'Part name, part number and a status tag. Only the first six are shown here to keep the panel short.',
    how: 'Taken from the component records for this aircraft. Open the Components page to see the whole list with service life.',
  },
};
