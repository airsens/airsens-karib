import type { InfoEntry } from './types';

/** Command Deck (/) — every card, chart and table column. */
export const dashboardInfo: Record<string, InfoEntry> = {
  'dash.page': {
    title: 'Command Deck',
    what: 'This is the first screen you land on after you sign in. Think of it as the morning briefing board for your whole fleet. One look and you know where you stand.',
    see: 'Six number cards across the top, a chart of how much your fleet has been flying, a ring showing the health of your aircraft, a short list of the aircraft that need you most, and a bar chart of your maintenance jobs.',
    how: 'Nothing here is typed in by hand. Every number is counted from the records already in AirSENS, so the moment someone logs a flight, raises a defect or moves a work order, these numbers change.',
  },

  /* ---- the six number cards ---- */
  'dash.kpi.fleetSize': {
    title: 'Fleet Size',
    what: 'How many aircraft are registered in your organisation.',
    see: 'The big number is your total fleet. The small line under it says how many of those are Airworthy right now, meaning fit to fly.',
    how: 'AirSENS counts every aircraft on your register. The small line counts the ones whose status is Airworthy.',
  },
  'dash.kpi.aog': {
    title: 'Aircraft on Ground (AOG)',
    what: 'AOG means Aircraft On Ground. It is an aircraft that cannot fly until something is fixed.',
    see: 'How many of your aircraft are grounded right now. Zero is what you want. Anything above zero shows in red because it needs attention straight away.',
    how: 'AirSENS counts the aircraft whose status is AOG. An aircraft is set to AOG when a safety-critical defect (MEL Category A) is raised against it, and it comes off AOG when the last open Category A defect is closed.',
  },
  'dash.kpi.openWO': {
    title: 'Open Work Orders',
    what: 'Maintenance jobs that have been created but are not finished yet.',
    see: 'The big number is every job that is not Closed, so Backlog, Planned, In Progress and QA all count. The small line says how many jobs carry AOG priority, which is the most urgent kind.',
    how: 'Counted from the Work Orders board: every work order whose stage is not Closed. The "critical" line counts the work orders marked with AOG priority.',
  },
  'dash.kpi.openDefects': {
    title: 'Open Defects',
    what: 'Faults that have been reported on your aircraft and not yet closed out.',
    see: 'The big number is all open defects across the fleet. The small line is how many of them were rated Critical.',
    how: 'Counted from the defects people have raised: everything that is not closed. "Critical" is the severity the person chose when raising it. A defect is closed when it is rectified on the MEL page.',
  },
  'dash.kpi.lowStock': {
    title: 'Low Stock Items',
    what: 'Parts in your stores where you have less on the shelf than the minimum you decided to keep.',
    see: 'How many part lines are running short. These are the ones you need to re-order.',
    how: 'For each part in Inventory, AirSENS compares the quantity on hand with the minimum quantity. If it is below the minimum, it is counted here.',
    note: 'It counts the same parts list as the Inventory page, so a part added there, or a quantity that changes, moves this number.',
  },
  'dash.kpi.adsb': {
    title: 'AD / SB Open',
    what: 'AD means Airworthiness Directive and SB means Service Bulletin. These are official safety notices from the aviation authorities and the manufacturers.',
    see: 'How many notices still need action on your fleet. Each one is work that has to be done or signed off.',
    how: 'Counted from the AD / SB list: every notice that is not marked Complied or N/A. So Open and In-work notices both count.',
    note: 'The list starts as a sample set. Notices you add or mark Complied on the AD / SB page change this number at once.',
  },

  /* ---- charts ---- */
  'dash.util': {
    title: 'Fleet Utilization, 30 days',
    what: 'How many hours your whole fleet has flown each day. It tells you how busy you have been.',
    see: 'A line chart with the date along the bottom and block hours up the side. A higher point means a busier day. Hover over any point to see the exact figure.',
    how: 'Every flight logged in AirSENS has block hours, which is the time from leaving the gate to parking at the other end. AirSENS adds up the block hours of every aircraft for each day and plots the latest 30 days that have flights in them. A day with no logged flights is simply not shown.',
  },
  'dash.status': {
    title: 'Fleet Status',
    what: 'A quick picture of how healthy your fleet is, split by colour.',
    see: 'A ring with green for Airworthy, amber for Due Soon, orange for Overdue and red for AOG. The number of aircraft in each group is listed underneath, and hovering a slice shows its number.',
    how: 'AirSENS counts how many aircraft carry each status. Airworthy means fit to fly. Due Soon means a scheduled check is coming up. Overdue means a scheduled task has passed its due date. AOG means grounded until a defect is fixed. A group with no aircraft is left out of the ring.',
  },
  'dash.pipeline': {
    title: 'Work Order Pipeline',
    what: 'Where all your maintenance jobs (work orders) are in the process, from not started to finished.',
    see: 'One bar for each stage: backlog, planned, in-progress, qa and closed. The longer the bar, the more jobs are sitting in that stage. A long backlog bar means work is piling up before it gets scheduled.',
    how: 'AirSENS counts the work orders in each stage on the Work Orders board. Move a job on the board and these bars change straight away. Closed jobs are included, so the closed bar only ever grows.',
  },

  /* ---- Priority Aircraft table ---- */
  'dash.priority': {
    title: 'Priority Aircraft',
    what: 'The aircraft that need your attention first.',
    see: 'Up to six aircraft. Grounded (AOG) ones always sit at the top, then the rest in order of whose next check is due soonest. Click any row, or the View all button, to open the Aircraft page.',
    how: 'AirSENS sorts the fleet with AOG aircraft first, then by the due date of each aircraft\'s next scheduled check (earliest first), and shows the top six.',
  },
  'dash.col.reg': {
    title: 'Reg (Registration)',
    what: 'The registration, also called the tail number. It is the aircraft\'s unique name, painted on the plane and used everywhere in AirSENS.',
  },
  'dash.col.model': {
    title: 'Model',
    what: 'The type of aircraft, with the variant shown in grey next to it.',
  },
  'dash.col.nextCheck': {
    title: 'Next Check',
    what: 'The next scheduled maintenance check this aircraft has to go through.',
    see: 'A check name such as A-Check or C-Check. A-Checks are lighter and more frequent. C-Checks are heavier and keep the aircraft out of service for longer.',
  },
  'dash.col.due': {
    title: 'Due',
    what: 'The calendar date by which that check has to be done.',
    see: 'The earlier the date, the higher the aircraft sits in this list.',
  },
  'dash.col.status': {
    title: 'Status',
    what: 'The health badge for the aircraft.',
    see: 'Airworthy means fit to fly. Due Soon means a check is coming up. Overdue means a check\'s due date has passed. AOG means the aircraft is on the ground and cannot fly until the problem is fixed.',
  },
};
