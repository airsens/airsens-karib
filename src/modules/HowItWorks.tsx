/**
 * HowItWorks.tsx  —  /how-it-works
 *
 * A plain-language guided tour of every AirSENS screen.
 * Written by Rilwan Olowu — for pilots, engineers, CAMO managers and admins
 * who want to know what each page does and what they're looking at.
 *
 * Structure
 *   • Role tabs at the top (Pilot / Engineer / CAMO / Admin / Platform)
 *   • Each role lists the screens that apply to that person
 *   • Every screen card has: what it is, what you see, how numbers are
 *     derived, and ℹ️ tooltips on every clickable / column / action
 */

import React, { useState } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

interface InfoTip {
  label: string;
  tip: string;
}

interface ScreenSection {
  title: string;
  route: string;
  emoji: string;
  whatItIs: string;
  whatYouSee: string[];
  howDerived?: string;
  infotips: InfoTip[];
}

interface RoleTab {
  id: string;
  label: string;
  emoji: string;
  who: string;
  screenIds: string[];
}

// ─── Tooltip component ────────────────────────────────────────────────────────

const Tip: React.FC<{ text: string }> = ({ text }) => {
  const [open, setOpen] = useState(false);
  return (
    <span className="tip-wrap">
      <button
        className="tip-btn"
        onClick={() => setOpen(o => !o)}
        aria-label="More info"
        title={text}
      >
        ℹ️
      </button>
      {open && (
        <span className="tip-bubble" role="tooltip">
          {text}
          <button className="tip-close" onClick={() => setOpen(false)}>✕</button>
        </span>
      )}
    </span>
  );
};

// ─── All screen definitions ───────────────────────────────────────────────────

const SCREENS: Record<string, ScreenSection> = {

  commandDeck: {
    title: 'Command Deck',
    route: '/',
    emoji: '🗺️',
    whatItIs:
      'This is the first thing you see when you log in. Think of it as your morning briefing board — a live snapshot of everything happening across your fleet right now.',
    whatYouSee: [
      'Four big number cards at the top (Fleet Size, Open Work Orders, Open Defects, MTBUR)',
      'A 30-day chart showing how much your fleet has been flying',
      'A bar chart showing how many aircraft are Airworthy vs Due Soon vs Overdue vs AOG',
      'A table of aircraft that need your attention most urgently — AOG (grounded) ones are always at the top',
      'A pipeline showing how your Work Orders are split across stages',
    ],
    howDerived:
      'Every number on this page comes live from your actual data. Log a flight → the utilisation chart updates. Raise a defect → the Open Defects count goes up immediately. Ground an aircraft → it jumps to the top of the Priority table. Nothing is manually entered here.',
    infotips: [
      { label: 'Fleet Size', tip: 'Total number of aircraft registered in your organisation.' },
      { label: 'Open Work Orders', tip: 'All work orders that are not yet Closed — includes Backlog, Planned, In-Progress and QA.' },
      { label: 'Open Defects', tip: 'Defects that have been raised but not yet rectified (closed). A Category A defect also shows the aircraft as AOG.' },
      { label: 'MTBUR', tip: 'Mean Time Between Unscheduled Removals — a reliability metric. The higher this number, the more reliably your fleet is performing. Computed from your logged defect and flight data.' },
      { label: '30-day utilisation chart', tip: 'Shows total block hours flown per day across the whole fleet over the past 30 days. Each bar = one day. Gaps mean no flights were logged that day.' },
      { label: 'Fleet Status chart', tip: 'Breaks your fleet into four health categories: Airworthy (green), Due Soon (amber), Overdue (orange), AOG / Grounded (red).' },
      { label: 'Priority Aircraft table', tip: 'Aircraft sorted by urgency — AOG first, then Overdue, then Due Soon. Click any row to open that aircraft\'s full profile.' },
      { label: 'Work Order Pipeline', tip: 'Shows how many WOs are in each stage: Backlog → Planned → In-Progress → QA → Closed. Helps you spot where work is getting stuck.' },
    ],
  },

  aircraft: {
    title: 'Aircraft',
    route: '/aircraft',
    emoji: '✈️',
    whatItIs:
      'Your entire fleet register in one place. Every aircraft your organisation operates is listed here with its current health status. Click any aircraft to open its full profile.',
    whatYouSee: [
      'A table of all aircraft with registration, model, total hours, total cycles, last flight date and current status badge',
      'Filter chips at the top to show only Airworthy / Due Soon / Overdue / AOG aircraft',
      'When you click an aircraft — a side drawer slides open with everything about that specific plane',
    ],
    howDerived:
      'Aircraft status (Airworthy / Due Soon / Overdue / AOG) is calculated automatically from the maintenance program. When an aircraft\'s hours or cycles get close to a scheduled maintenance threshold, it goes Amber. When it passes the threshold, it goes Overdue. When a Category A defect is raised against it, it goes AOG (Aircraft on Ground).',
    infotips: [
      { label: 'Registration', tip: 'The tail number — the unique identifier for each aircraft (e.g. 9Y-JOY).' },
      { label: 'Total Hours', tip: 'Total airframe flight hours logged since new. This number increases every time a flight is logged against this aircraft.' },
      { label: 'Total Cycles', tip: 'Total number of take-off and landing cycles. Each flight = 1 cycle minimum. High cycles on older aircraft = more structural wear.' },
      { label: 'Status badge', tip: 'Green = Airworthy (all checks in tolerance). Amber = Due Soon (a maintenance check is approaching). Orange = Overdue (a check has passed its limit). Red = AOG (Aircraft on Ground — has an open Category A defect or a check is critically overdue).' },
      { label: 'Log Flight button (in drawer)', tip: 'Opens the Log Flight form to record a completed flight. Only appears if you have write permission on this module.' },
      { label: 'Raise Defect button (in drawer)', tip: 'Opens the Raise Defect form to report a fault found on this aircraft. Only appears if you have write permission.' },
      { label: 'Maintenance program bars (in drawer)', tip: 'Each bar shows how close a scheduled check is to its limit. Red bar = almost due or already overdue. The percentage shows how much of the interval has been used.' },
      { label: 'Open Defects (in drawer)', tip: 'List of active defects that have not been closed yet. Each shows severity, ATA chapter and MEL category.' },
      { label: 'Installed Components (in drawer)', tip: 'All tracked components fitted to this aircraft — rotables, life-limited parts. Each shows hours remaining until its life limit or overhaul is due.' },
    ],
  },

  logFlight: {
    title: 'Log Flight',
    route: 'Opens as a drawer from the Aircraft page',
    emoji: '📋',
    whatItIs:
      'This is where you record every flight that an aircraft has completed. When you save a flight, AirSENS automatically updates the aircraft\'s total hours, the engine hours, and the life hours on every installed component. You don\'t have to update anything else manually.',
    whatYouSee: [
      'A form with: Date, Departure airport (ICAO code), Arrival airport (ICAO code), Block Hours (how long the flight was), Cycles (number of take-offs/landings), Payload (how much cargo/passengers), Load Factor',
      'A live preview showing the aircraft\'s current totals and what they will be AFTER you save',
    ],
    howDerived:
      'When you hit Save: the block hours are added to the aircraft total, to each engine individually, and to every component installed on that aircraft. The maintenance program for that aircraft is then rechecked — if any task threshold is now exceeded, the aircraft status updates automatically.',
    infotips: [
      { label: 'ICAO code', tip: 'A 4-letter airport code used internationally. For example: TTPP = Piarco International (Trinidad), MKJP = Norman Manley (Jamaica), MHTG = Tegucigalpa (Honduras). You can type the full name and it will search.' },
      { label: 'Block Hours', tip: 'Time from when the aircraft pushes back from the gate to when it parks at destination — engine start to engine stop. This is what gets added to the aircraft\'s total time.' },
      { label: 'Cycles', tip: 'Number of pressurisation cycles. For a simple hop this is 1. If the aircraft made two separate flights, it\'s 2. Cycles age the airframe differently from hours.' },
      { label: 'Payload', tip: 'Total weight carried — passengers + cargo + fuel above taxi fuel. Used by the Amplification Factor engine to calculate how hard the flight was on the airframe.' },
      { label: 'Load Factor', tip: 'What percentage of maximum payload was used. 0.9 means the aircraft was 90% loaded. High load factors over time amplify maintenance costs.' },
      { label: 'Live rollup preview', tip: 'Shows you exactly what the new aircraft and engine totals will look like before you commit. This prevents accidental wrong entries.' },
    ],
  },

  raiseDefect: {
    title: 'Raise Defect',
    route: 'Opens as a drawer from the Aircraft page',
    emoji: '⚠️',
    whatItIs:
      'Use this to report any fault, damage or abnormality found on an aircraft. AirSENS automatically looks at the description and assigns a MEL category — which tells you how long the aircraft can still fly before the defect must be fixed.',
    whatYouSee: [
      'A form with: ATA Chapter (which system the fault is in), Description of the fault, Severity level, Safety-Critical checkbox',
      'A live MEL auto-classification box that shows the MEL category as you type',
    ],
    howDerived:
      'The MEL (Minimum Equipment List) is a regulatory document that says which defects allow continued operation and for how long. Category A = must be fixed immediately (aircraft grounded). Category B = 3 days. Category C = 10 days. Category D = 120 days. AirSENS reads your defect description and assigns the most likely category automatically.',
    infotips: [
      { label: 'ATA Chapter', tip: 'The aviation industry\'s numbering system for aircraft systems. ATA 32 = Landing Gear. ATA 71 = Engines. ATA 27 = Flight Controls. It helps engineers find the defect quickly.' },
      { label: 'Severity', tip: 'How serious is this fault right now? Low = cosmetic issue, no operational impact. Medium = monitoring needed. High = flight safety relevance.' },
      { label: 'Safety Critical checkbox', tip: 'Tick this if the defect could directly affect the safety of flight. This flag is permanent in the audit trail and escalates the defect visibility.' },
      { label: 'MEL Auto-classification', tip: 'The system reads your description and assigns a MEL category automatically. Category A = AOG (aircraft grounded immediately). B = must fix within 3 calendar days. C = within 10 days. D = within 120 days. You can override if needed.' },
      { label: 'AOG result', tip: 'If the system assigns Category A, the aircraft status automatically switches to AOG (red) and it appears at the top of the Command Deck priority table.' },
    ],
  },

  components: {
    title: 'Components',
    route: '/components',
    emoji: '🔧',
    whatItIs:
      'Every tracked part fitted to your aircraft lives here. This page shows the full component tree — from the aircraft itself down to individual rotable parts — with how many hours each component has used and how many hours it has left before it needs overhaul or replacement.',
    whatYouSee: [
      'An aircraft selector at the top',
      'A hierarchical tree showing every tracked component on that aircraft',
      'For each component: Part Number, Serial Number, category (Rotable/Fixed/Consumable), life bar showing usage, and status',
    ],
    howDerived:
      'Component hours advance automatically every time a flight is logged against the parent aircraft. You never manually update component hours — they roll forward with the aircraft. When a component hits its life limit, its status changes to Overdue.',
    infotips: [
      { label: 'Rotable', tip: 'A component that can be removed, overhauled and refitted — like a landing gear actuator or a fuel pump. It has a finite life measured in hours or cycles.' },
      { label: 'Fixed', tip: 'A component that is structurally part of the aircraft and not normally removed — like a wing spar fitting.' },
      { label: 'Consumable', tip: 'A use-once part — filters, seals, o-rings. These are replaced at set intervals.' },
      { label: 'Life bar', tip: 'Shows what percentage of the component\'s total approved life has been used. Green = plenty of life remaining. Amber = getting close. Red = at or past the limit.' },
      { label: 'TBO', tip: 'Time Between Overhaul — the manufacturer\'s approved interval between major overhauls. For engines this is typically measured in hours.' },
    ],
  },

  fleetPlanning: {
    title: 'Fleet Planning',
    route: '/fleet-planning',
    emoji: '📅',
    whatItIs:
      'A visual calendar showing every upcoming maintenance check across your entire fleet for the next 30, 60 and 90 days. Think of it as a Gantt chart for aircraft maintenance — you can see at a glance which aircraft need attention and when.',
    whatYouSee: [
      'A timeline with today marked by a vertical line',
      'Coloured bars for each aircraft showing when their next scheduled checks are due',
      'Green = plenty of time. Amber = check is approaching. Red = check is due or overdue',
    ],
    howDerived:
      'The bars are calculated from each aircraft\'s maintenance program and its current hours/cycles. The system works backwards from the last completion date and the interval to predict the next due date. The today marker is always the actual current date — not hardcoded.',
    infotips: [
      { label: 'Today marker', tip: 'The vertical line showing today\'s date. Any bar that has already passed this line is overdue.' },
      { label: 'Green bar', tip: 'This check is not due for more than 30 days. No action needed right now.' },
      { label: 'Amber bar', tip: 'This check is coming up within 30 days. Start planning resources and parts.' },
      { label: 'Red bar', tip: 'This check is due within 7 days or is already overdue. Immediate scheduling required.' },
      { label: 'Check codes', tip: 'DAILY = daily inspection. 100HR = every 100 flight hours. 500HR = every 500 hours. 1000HR = every 1,000 hours. 5000HR = every 5,000 hours. 2000FC = every 2,000 flight cycles.' },
    ],
  },

  logbook: {
    title: 'Logbook & Ops',
    route: '/logbook',
    emoji: '📒',
    whatItIs:
      'The digital flight logbook — every flight that has ever been logged in AirSENS is stored here in one place. This is your official operations record.',
    whatYouSee: [
      'A 30-day trend chart showing daily flight activity',
      'A full table of all logged flights: date, aircraft, route (from → to), block hours, cycles, logged by',
      'Download buttons for CSV (Excel) and PDF export',
    ],
    howDerived:
      'Every entry here was created by someone using the Log Flight function on the Aircraft page. Entries are immutable — once logged, a flight cannot be edited (only a superadmin can reset the demo data). This preserves the integrity of the operations record.',
    infotips: [
      { label: 'Block Hours column', tip: 'The duration of that specific flight — from gate departure to gate arrival.' },
      { label: 'Cycles column', tip: 'Number of pressurisation cycles on that flight. Typically 1 per flight leg.' },
      { label: 'Logged By column', tip: 'The engineer or staff member who entered this flight record into AirSENS. This is part of the audit trail.' },
      { label: 'CSV Export', tip: 'Downloads the full logbook as a spreadsheet file you can open in Excel or Google Sheets.' },
      { label: 'PDF Export', tip: 'Downloads a formatted PDF report with the Karib Aerospace letterhead — suitable for regulatory submissions.' },
    ],
  },

  amp: {
    title: 'Maintenance Program (AMP)',
    route: '/amp',
    emoji: '📐',
    whatItIs:
      'The Approved Maintenance Programme — the master schedule of all required maintenance tasks for your fleet. This page shows every task, its interval, when it was last done, and whether it is currently compliant.',
    whatYouSee: [
      'A table of maintenance tasks organised by aircraft and interval type',
      'For each task: task code, interval (hours/cycles/days), last completion, next due, compliance status',
    ],
    howDerived:
      'Each task\'s due date is calculated from: last completion date/hours/cycles + the interval value. When a flight is logged, the system rechecks all tasks and updates compliance status automatically.',
    infotips: [
      { label: 'Task code', tip: 'A reference code like DAILY, 100HR, 1000HR, 2000FC. These are defined in the aircraft\'s approved maintenance schedule.' },
      { label: 'Interval type', tip: 'Whether this task recurs based on calendar time (days), flight hours, or cycles. Some tasks use whichever comes first — "hours/cycles/days whichever is earlier".' },
      { label: 'Compliance status', tip: 'Green = within limit. Amber = approaching limit (less than 10% buffer remaining). Red = overdue (limit exceeded).' },
    ],
  },

  adsb: {
    title: 'AD / SB Tracking',
    route: '/adsb',
    emoji: '📜',
    whatItIs:
      'Airworthiness Directives (ADs) and Service Bulletins (SBs) are official safety notices issued by aviation authorities and manufacturers. This page tracks every AD and SB that applies to your fleet and shows how many of your aircraft have complied.',
    whatYouSee: [
      'Filter chips: All / AD / SB',
      'A table with: reference number, title, issuing authority, classification (mandatory/recommended), and fleet compliance percentage',
      'Mandatory ADs are highlighted — these are legally required to be done',
    ],
    howDerived:
      'Compliance percentage is calculated as: (number of aircraft on which this task is recorded as complete) ÷ (total number of applicable aircraft) × 100.',
    infotips: [
      { label: 'AD (Airworthiness Directive)', tip: 'A legally mandatory instruction from an aviation authority (like the FAA or EASA). Non-compliance means the aircraft cannot legally fly. These are highlighted in the table.' },
      { label: 'SB (Service Bulletin)', tip: 'A manufacturer\'s recommended modification or inspection. Usually not legally mandatory but often best practice. Skipping SBs can affect warranties and resale value.' },
      { label: 'Compliance %', tip: 'What percentage of your fleet has completed this AD or SB. 100% = all aircraft done. Anything below 100% on a mandatory AD is a regulatory risk.' },
      { label: 'Authority', tip: 'The body that issued the directive — FAA (US), EASA (Europe), TCCA (Canada), CAAC (China), or the aircraft\'s state of manufacture.' },
    ],
  },

  mel: {
    title: 'MEL (Minimum Equipment List)',
    route: '/mel',
    emoji: '🔴',
    whatItIs:
      'This page shows all currently open defects across your fleet, organised by MEL category. The MEL is the rulebook that tells you which faults an aircraft is allowed to fly with and for how long. This is a live defect board — not a static list.',
    whatYouSee: [
      'Four KPI cards at the top: how many open defects are in each category (A, B, C, D)',
      'A table of all open defects: aircraft, ATA chapter, description, category, raised date, due date (rectification deadline)',
      'A Rectify button on each row',
    ],
    howDerived:
      'Every row here came from a Raise Defect action. The due date is calculated automatically: Category A = same day (AOG). Category B = raised date + 3 calendar days. Category C = raised date + 10 days. Category D = raised date + 120 days. When a defect is past its due date and not yet closed, it shows in red.',
    infotips: [
      { label: 'Category A', tip: 'The most serious category — the aircraft must be grounded immediately until this defect is fixed. When you raise a Cat-A defect, the aircraft automatically becomes AOG.' },
      { label: 'Category B', tip: 'Must be rectified within 3 calendar days. The aircraft can continue flying during this window but the clock is ticking.' },
      { label: 'Category C', tip: 'Must be rectified within 10 calendar days. Less urgent but still on a legal deadline.' },
      { label: 'Category D', tip: 'Can be deferred for up to 120 calendar days. These are low-impact defects that can be batched into a scheduled maintenance visit.' },
      { label: 'Rectify button', tip: 'Click this when the defect has been physically fixed. It closes the defect record, reduces the Open Defects count, and — if it was Category A — automatically clears the AOG status from the aircraft (provided no other Cat-A defects remain open).' },
      { label: 'ATA Chapter', tip: 'The aircraft system number. Click the column header to sort by system to group similar defects together.' },
    ],
  },

  reliability: {
    title: 'Reliability',
    route: '/reliability',
    emoji: '📊',
    whatItIs:
      'Your fleet\'s health scorecard. This page analyses your actual flight and defect data to tell you how reliably your fleet is performing — where faults are occurring most often and whether things are getting better or worse over time.',
    whatYouSee: [
      'Dispatch Reliability % — the headline number',
      'Defects by ATA chapter — a bar chart showing which aircraft systems are causing the most problems',
      'Defect trend — is reliability going up or down over time?',
      'MTBUR by component family — which parts fail most often',
      'Download buttons for Excel CSV and PDF report',
    ],
    howDerived:
      'Dispatch Reliability = (flights dispatched on time without a defect delay) ÷ (total scheduled dispatches) × 100. The ATA breakdown and trend charts are both computed from your actual logged defect data — the more flights and defects you log, the more accurate these figures become.',
    infotips: [
      { label: 'Dispatch Reliability %', tip: 'Industry standard KPI. 99%+ is excellent. Below 98% is a flag for the CAMO manager. This tells you what percentage of flights departed without a maintenance-related delay or cancellation.' },
      { label: 'MTBUR', tip: 'Mean Time Between Unscheduled Removals. A higher MTBUR = more reliable. Calculated as: total flight hours ÷ number of unscheduled component removals.' },
      { label: 'ATA defect breakdown', tip: 'Shows which aircraft systems are generating the most defects. A spike in one ATA chapter can indicate a systemic issue — a bad batch of parts, an aggressive operating environment, or a maintenance process that needs review.' },
      { label: 'Defect trend chart', tip: 'Month-by-month defect count. Rising trend = deteriorating reliability. Falling trend = your maintenance programme is working.' },
      { label: 'PDF Report', tip: 'Generates a formatted reliability report with Karib Aerospace letterhead — suitable for CAMO meetings, airline management reviews, or regulator submissions.' },
    ],
  },

  configuration: {
    title: 'Configuration',
    route: '/configuration',
    emoji: '🔩',
    whatItIs:
      'Tracks the modification history of each aircraft — from how it was originally designed, to how it was built, to how it looks today after years of modifications. This is essential for continued airworthiness management.',
    whatYouSee: [
      'An aircraft selector',
      'A three-stage configuration timeline: As-Designed → As-Built → As-Maintained',
      'A history of every recorded modification with date, description, and approval reference',
    ],
    howDerived:
      'Configuration changes are entered manually by the CAMO manager or engineer when a modification or repair is embodied. Each entry creates an audit record.',
    infotips: [
      { label: 'As-Designed', tip: 'The original manufacturer\'s configuration — how the aircraft came out of the factory.' },
      { label: 'As-Built', tip: 'The configuration when the aircraft entered service with your operator — including any modifications done during purchase or at induction.' },
      { label: 'As-Maintained', tip: 'The aircraft\'s current configuration today — reflects all modifications, repairs and replacements that have happened during service.' },
      { label: 'Modification history', tip: 'Each row is an approved change to the aircraft. The approval reference (STC, STM, SB, etc.) is recorded so you can prove airworthiness during a CAA audit.' },
    ],
  },

  workOrders: {
    title: 'Work Orders',
    route: '/work-orders',
    emoji: '🛠️',
    whatItIs:
      'The maintenance job board. Every piece of maintenance work is tracked as a Work Order — from a simple inspection to a full engine removal. The board uses a Kanban system (like a visual checklist) where each job moves through stages until it\'s signed off and closed.',
    whatYouSee: [
      'Five columns: Backlog → Planned → In-Progress → QA → Closed',
      'Each card shows: WO number, aircraft, job title, priority, assigned engineer, due date',
      'A "New Work Order" button to create a job',
      'Download buttons for CSV and PDF export',
    ],
    howDerived:
      'Work Orders are created either manually by an engineer or admin, or (in Phase 1) automatically triggered when an aircraft hits a maintenance threshold. Each WO has a priority (Routine / Urgent / AOG) and estimated man-hours.',
    infotips: [
      { label: 'Backlog', tip: 'Jobs that need to be done but haven\'t been scheduled yet. This is where new work orders land when first created.' },
      { label: 'Planned', tip: 'Jobs that have been scheduled — a date and engineer have been assigned but work hasn\'t started yet.' },
      { label: 'In-Progress', tip: 'Work has physically started on this job. The aircraft may still be flying if the defect allows it (non-AOG work).' },
      { label: 'QA', tip: 'Work is complete — waiting for a Quality Assurance check or second-sign inspection before the job can be officially closed.' },
      { label: 'Closed', tip: 'Job is fully signed off. All work completed, QA passed, records filed.' },
      { label: 'Drag and drop', tip: 'You can drag a work order card from one column to the next to move it through the pipeline. You need write permission on the Work Orders module to drag cards.' },
      { label: 'Priority badge', tip: 'Routine = can wait for next available slot. Urgent = should be done in the current maintenance period. AOG = aircraft is grounded — this job must be done before next flight.' },
      { label: 'Man-Hours', tip: 'Estimated time for the job in labour hours. This feeds your planning and helps you manage engineer workload.' },
    ],
  },

  inventory: {
    title: 'Inventory',
    route: '/inventory',
    emoji: '📦',
    whatItIs:
      'Your parts and consumables stockroom — every item in your stores is listed here with its current quantity, location, minimum stock level, and reorder status.',
    whatYouSee: [
      'A parts table with: Part Number, Description, Quantity in stock, Minimum quantity, Location, Unit cost, Shelf life, Low-stock flag',
      'Total stock value at a glance',
      'Items highlighted when stock falls below the minimum quantity',
    ],
    howDerived:
      'Stock levels are managed manually — when parts are issued against a work order or received from a supplier, the quantity is updated. The stock value is calculated as: quantity × unit cost for each item.',
    infotips: [
      { label: 'Part Number (P/N)', tip: 'The manufacturer\'s unique reference for this part. This is what you use when ordering from suppliers.' },
      { label: 'Serial Number (S/N)', tip: 'The unique identity number for this specific physical item — important for traceability on life-limited or critical parts.' },
      { label: 'Minimum Quantity', tip: 'The lowest acceptable stock level you\'ve set. When actual stock drops to or below this level, the row is highlighted in amber as a reorder alert.' },
      { label: 'Shelf Life', tip: 'Some parts have an expiry date — sealants, tyres, oxygen equipment. This shows when this batch expires. Expired stock cannot be fitted to an aircraft.' },
      { label: 'Low-stock flag', tip: 'Red flag appears when quantity ≤ minimum quantity. This means you need to raise a purchase order before you run out.' },
      { label: 'Stock Value', tip: 'Total value of all inventory = sum of (quantity × unit cost) for every item. Useful for insurance, budgeting and financial reporting.' },
    ],
  },

  toolsManuals: {
    title: 'Tools & Manuals',
    route: '/tools-manuals',
    emoji: '📚',
    whatItIs:
      'A reference library for approved documents, maintenance manuals, tooling records and certifications. In the current version this is a placeholder — full document management (upload, version control, expiry tracking) is coming in Phase 2.',
    whatYouSee: [
      'A reference table of tools and manual records',
      'Each entry shows document type, reference, revision, approval status and expiry date',
    ],
    infotips: [
      { label: 'Revision', tip: 'Which version of this document is on file. Aviation documents are updated regularly by manufacturers and authorities. Using an outdated revision is a compliance risk.' },
      { label: 'Expiry date', tip: 'Some approvals (like tool calibration certificates) expire and must be renewed. This field tracks that date.' },
    ],
  },

  sales: {
    title: 'Sales & Invoice',
    route: '/sales',
    emoji: '💼',
    whatItIs:
      'Quotation and invoicing for MRO (Maintenance, Repair & Overhaul) work. This module lets you generate quotes for maintenance jobs and track revenue. Full invoice builder with line items, tax and PDF generation is coming in Phase 3.',
    whatYouSee: [
      'A list of quotations with status (Draft / Sent / Accepted / Invoiced)',
      'Each quote shows customer, aircraft, total value, and date',
    ],
    infotips: [
      { label: 'MRO', tip: 'Maintenance, Repair and Overhaul — the services your team performs on client aircraft. This module is where you charge for that work.' },
      { label: 'Quotation status', tip: 'Draft = internal working copy, not sent yet. Sent = customer has received it. Accepted = customer approved it. Invoiced = work is done and invoice raised.' },
    ],
  },

  amplification: {
    title: 'Amplification Factor',
    route: '/amplification',
    emoji: '📈',
    whatItIs:
      'This is one of the things that makes AirSENS unique — no other system in the market has this. The Amplification Factor (AF) shows you how the way you operate your aircraft today is amplifying your future maintenance costs. It\'s an early warning system for your wallet.',
    whatYouSee: [
      'Five sliders you can move to describe your operation: Payload Ratio, Cycles Per Day, Load Factor, Environmental Severity, Average Sector Length',
      'An AF score that updates live as you move the sliders',
      'A 10-year cost projection chart: what you\'ll spend at your current operating pattern vs what you\'d spend at a healthier pattern',
      'A recommendation telling you what to change to reduce your AF',
    ],
    howDerived:
      'The AF engine uses a proprietary formula combining your five inputs to calculate a multiplier. An AF of 1.0 means normal baseline cost. AF of 1.5 means you\'re heading for 50% more maintenance spend than you should be. The structural condition of your aircraft (from the SFI engine on the Structural page) also feeds into this number.',
    infotips: [
      { label: 'Payload Ratio slider', tip: 'What fraction of maximum payload do you typically carry? Flying consistently heavy (above 85%) accelerates structural wear and increases maintenance frequency.' },
      { label: 'Cycles/Day slider', tip: 'How many take-off and landing cycles does each aircraft do per day? Short-haul operations with 6+ cycles/day are much harder on the airframe than long-haul with 1 cycle/day.' },
      { label: 'Load Factor slider', tip: 'Commercial load factor — are your aircraft commercially full? A heavily loaded cabin means more weight, more structural stress.' },
      { label: 'Environment Severity slider', tip: 'The harshness of your operating environment. Caribbean and tropical coastal operations = high humidity, salt air, UV — all of which accelerate corrosion and material degradation. Desert = sand and heat. Temperate = milder.' },
      { label: 'Average Sector Hours slider', tip: 'How long are your typical flights? Very short sectors (under 45 minutes) are hard on engines because takeoff is the most stressful phase of flight. Longer sectors spread the stress more economically.' },
      { label: 'AF Score', tip: 'Your Amplification Factor — a multiplier on baseline maintenance cost. 1.0 = industry average. 1.3 = 30% more than you should be spending. 1.8+ = severe — your operation needs review.' },
      { label: 'Fatigue Index', tip: 'A 0-100 score derived from your inputs. Under 30 = healthy. 30-60 = moderate. 60-80 = elevated. Above 80 = critical — structural inspections should be increased.' },
      { label: 'Cost multiplier', tip: 'How much more you\'re spending vs a baseline operation. 1.4× means 40% more maintenance cost than a comparable operator in a standard environment.' },
      { label: 'Structural AF modifier', tip: 'A number fed in from the Structural page (SFI engine). If your aircraft has a high structural fatigue index, that makes your overall AF worse. The two engines are linked.' },
      { label: '10-year projection chart', tip: 'The blue line is what you\'ll spend if you continue as-is. The green line is what you could spend with optimised operations. The gap between them is money that can be saved.' },
    ],
  },

  structural: {
    title: 'Structural (DTE / DTI)',
    route: '/structural',
    emoji: '🏗️',
    whatItIs:
      'This is Promise Benebo\'s Structural Fatigue Index engine — the technical heart of AirSENS. It calculates how structurally fatigued your aircraft are based on their flight history, repairs, hard landings and operating environment. No other operator-level system in the world does this.',
    whatYouSee: [
      'An aircraft selector and three input controls: Environment Severity, Hard Landing Count',
      'A large SFI gauge (0-100 score) with colour coding',
      'Four tabs: Overview, Repairs Log, Inspection Intervals, Fatigue Drivers',
      'A log repairs form to record structural repairs',
    ],
    howDerived:
      'The SFI score combines: total flight cycles, pressurisation cycles, environmental severity, hard landings, and the classification of any structural repairs (Primary / Secondary / Tertiary load path × DTI category A/B/C). If 6 or more Primary load path repairs exist, a WFD amplifier kicks in that rapidly increases the score.',
    infotips: [
      { label: 'SFI Score (0-100)', tip: 'Structural Fatigue Index. Under 30 = healthy structure. 30-60 = monitoring phase. 60-80 = elevated — inspections should be increased. Above 80 = critical structural programme required. 100 = worst case.' },
      { label: 'WFD Risk', tip: 'Widespread Fatigue Damage — when multiple repairs in the same structural zone interact and amplify each other\'s risk. AirSENS monitors your repair count and raises WFD warnings at 6, 9, 12, and 200+ primary repairs.' },
      { label: 'Load Path: Primary', tip: 'Main structural members that carry flight loads — wing spars, fuselage frames, pressure bulkheads. A repair here has 3× the fatigue weight of a Tertiary repair. This is the most serious classification.' },
      { label: 'Load Path: Secondary', tip: 'Supporting structure — ribs, stringers, doublers. Important but not the main load-carrying path. Weight factor: 1.5×.' },
      { label: 'Load Path: Tertiary', tip: 'Non-structural or lightly loaded members — fairings, brackets. Lowest fatigue contribution. Weight factor: 0.5×.' },
      { label: 'DTI Category A', tip: 'Damage Tolerance Inspection Category A — highest criticality repair. Requires the most frequent inspection intervals. Severity multiplier: 2.5×.' },
      { label: 'DTI Category B', tip: 'Medium criticality repair. Regular inspections needed but at a longer interval than Cat A. Multiplier: 1.5×.' },
      { label: 'DTI Category C', tip: 'Lowest criticality repair. Standard inspection programme applies. Multiplier: 1.0×.' },
      { label: 'Hard Landing Count', tip: 'Number of hard landings recorded for this aircraft. Each hard landing adds 1.5 points to the SFI score (capped at 10 total). Hard landings can damage landing gear, wing attachments and keel beams.' },
      { label: 'Structural AF Modifier', tip: 'The SFI score feeds directly into the Amplification Factor engine on the AF page. A high SFI makes your overall AF worse — the structural condition of the aircraft drives up the cost multiplier.' },
      { label: 'Per-repair inspection intervals', tip: 'The Inspection Intervals tab shows the derived inspection interval for each logged repair. This is calculated from the load path classification, DTI category, and total cycle count. These intervals should inform your maintenance programme.' },
      { label: 'Fatigue Drivers tab', tip: 'A breakdown chart showing which factors are contributing most to the SFI score — cycles, pressurisation, environment, hard landings or repairs. Use this to understand what\'s driving the score up.' },
    ],
  },

  ageing: {
    title: 'Ageing Aircraft',
    route: '/ageing',
    emoji: '📋',
    whatItIs:
      'As aircraft get older, international aviation regulations require specific ageing programmes. This page tracks your compliance with four programmes: SSID, ASIP, CPCP and FAR 26 / EASA Part-26.',
    whatYouSee: [
      'A card for each of the four ageing programmes with its regulatory description and current status',
      'Age-triggered requirement thresholds (8yr / 10yr / 12yr / 15yr / 20yr)',
      'A chart showing your fleet spread by age',
      'WFD (Widespread Fatigue Damage) review flags for aircraft over 15 years old',
    ],
    howDerived:
      'Programme requirements are triggered automatically based on each aircraft\'s year of manufacture. When an aircraft reaches a threshold age, the corresponding programme requirement activates. Compliance status is updated manually by the CAMO manager.',
    infotips: [
      { label: 'SSID', tip: 'Supplemental Structural Inspection Document — manufacturer-issued programme for inspecting ageing structure beyond the basic maintenance programme. Mandatory after a certain age threshold.' },
      { label: 'ASIP', tip: 'Ageing Systems and Structures Inspection Programme — covers wiring, hydraulics, and structures in aircraft that have been in service for many years.' },
      { label: 'CPCP', tip: 'Corrosion Prevention and Control Programme — mandatory programme to identify and prevent structural corrosion on ageing aircraft. Particularly important in tropical and coastal operating environments like the Caribbean.' },
      { label: 'FAR 26 / EASA Part-26', tip: 'US FAA and European EASA regulations specifically governing continued structural airworthiness of ageing transport aircraft. Compliance is legally required.' },
      { label: 'WFD flag', tip: 'Aircraft over 15 years old require a formal Widespread Fatigue Damage review. This flag appears automatically when an aircraft reaches that age threshold.' },
    ],
  },

  adminPanel: {
    title: 'Admin Panel',
    route: '/admin',
    emoji: '⚙️',
    whatItIs:
      'The management console for your organisation\'s users and permissions. As an Org Admin, you can create engineer accounts, assign which modules they can access, and see a full audit trail of everything that has happened in the system.',
    whatYouSee: [
      'A user table showing everyone in your organisation with their role and status',
      'A live quota indicator: how many users and admins you have used vs your plan limit',
      'An Add Engineer button (greyed out when you\'ve hit your quota)',
      'Three tabs: Users, Audit Log, Organisation',
    ],
    howDerived:
      'Your user and aircraft quotas are set by Karib Aerospace (the platform owner) based on your plan — Starter, Professional or Enterprise. You cannot exceed these limits. The audit log captures every action taken in your organisation with a timestamp and the user who did it.',
    infotips: [
      { label: 'Quota indicator', tip: 'Shows X/Y format — e.g. "3/5 users" means you have 3 engineers and can add 2 more on your plan. Contact Karib Aerospace to increase your quota.' },
      { label: 'Permission matrix', tip: 'When you create or edit a user, you can assign permissions for each of the 18 modules. Each module has four levels: View (read only), Read (see full detail), Write (create new records), Edit (change existing records).' },
      { label: 'Audit log', tip: 'An immutable record of every action — login, flight logged, defect raised, work order moved, user created. With timestamp and the user who performed the action. This is your regulatory trail.' },
      { label: 'Organisation tab', tip: 'Shows your organisation details — name, ICAO prefix, approval reference, plan type, and your contact with Karib Aerospace.' },
      { label: 'Reset demo data button', tip: 'Wipes all data and reloads the original demo dataset. Use this to start fresh during evaluation. This action is logged and cannot be undone.' },
    ],
  },

  controlTower: {
    title: 'Control Tower',
    route: '/control-tower',
    emoji: '🗼',
    whatItIs:
      'The platform owner\'s master console — only Rilwan Olowu and Promise Benebo can access this. This is where all client organisations are managed: set up, configured, quota-limited, activated or suspended. It is completely invisible to every other user.',
    whatYouSee: [
      'Organisations tab: every client on the platform, with their plan, user counts, aircraft counts and quota bars',
      'All Users tab: every single user across every organisation in one global table',
      'Analytics tab: plan distribution, user role breakdown, capacity utilisation',
      'Audit Trail tab: everything that has ever happened on the entire platform',
    ],
    infotips: [
      { label: 'Activate / Suspend toggle', tip: 'Flip an organisation from Active to Suspended instantly. A suspended organisation\'s users cannot log in. Used for non-payment or compliance issues.' },
      { label: 'Send Invite button', tip: 'Opens your email client with a pre-written onboarding email to the new client — their login details, the app URL, and getting-started instructions.' },
      { label: 'Quota bars', tip: 'Shows each org\'s usage vs their plan limits for users and aircraft. When a bar is full, that org cannot add more until their plan is upgraded.' },
      { label: 'Analytics tab', tip: 'Platform-level business intelligence — how many orgs on each plan, how full capacity is across the platform, revenue model picture.' },
      { label: 'Platform-wide audit trail', tip: 'Every action by every user in every organisation, timestamped and logged. This is the ultimate accountability record for the platform.' },
    ],
  },

  sensAI: {
    title: 'SENS AI Assistant',
    route: 'Floating button — bottom right of every screen',
    emoji: '🤖',
    whatItIs:
      'SENS is your always-on digital colleague. It reads your live fleet data and answers your questions in plain language — no need to navigate menus or know where to look. Click the cyan button in the bottom-right corner of any screen to open it.',
    whatYouSee: [
      'A chat interface where you type a question',
      'SENS reads your actual fleet data and responds with real numbers and facts',
      'An "Email Support" button if SENS can\'t answer your question',
    ],
    howDerived:
      'SENS is a rule-based engine — it reads your live data store and constructs answers from real figures. It knows your AOG count, your open defects, your due-soon checks, your fleet size. Everything it tells you is from your actual data, not generic advice.',
    infotips: [
      { label: 'What to ask SENS', tip: 'Try: "How many aircraft are AOG?" / "What defects are overdue?" / "Which aircraft is due a check this week?" / "How do I raise a defect?" / "What does the Amplification Factor mean?" / "Who is in my organisation?"' },
      { label: 'Email Support button', tip: 'If SENS can\'t answer, this opens an email to karib.aerospace@outlook.com with your question pre-filled. Karib Aerospace will respond directly.' },
      { label: 'Phase 4 upgrade', tip: 'In Phase 4, SENS will be upgraded to a full AI assistant powered by Claude — able to answer complex analytical questions, generate reports, and provide proactive fleet health alerts.' },
    ],
  },
};

// ─── Role definitions ─────────────────────────────────────────────────────────

const ROLES: RoleTab[] = [
  {
    id: 'pilot',
    label: 'Pilot',
    emoji: '🧑‍✈️',
    who: 'Pilots see only the aircraft they fly. Your job in AirSENS is simple: check your aircraft\'s status, report faults you find, and confirm your sector.',
    screenIds: ['commandDeck', 'aircraft', 'raiseDefect', 'mel', 'sensAI'],
  },
  {
    id: 'engineer',
    label: 'Engineer',
    emoji: '🔧',
    who: 'Engineers are the backbone of AirSENS. You log flights, raise and close defects, manage work orders, track components, and keep the maintenance records up to date.',
    screenIds: ['commandDeck', 'aircraft', 'logFlight', 'raiseDefect', 'components', 'workOrders', 'mel', 'logbook', 'inventory', 'toolsManuals', 'sensAI'],
  },
  {
    id: 'camo',
    label: 'CAMO Manager',
    emoji: '📋',
    who: 'CAMO Managers oversee the entire airworthiness picture. You use AirSENS to plan maintenance, analyse reliability, track regulatory compliance, and manage the fleet\'s structural health.',
    screenIds: ['commandDeck', 'aircraft', 'fleetPlanning', 'amp', 'adsb', 'mel', 'reliability', 'configuration', 'workOrders', 'amplification', 'structural', 'ageing', 'sensAI'],
  },
  {
    id: 'admin',
    label: 'Admin',
    emoji: '⚙️',
    who: 'Org Admins manage the people and permissions in your organisation. You create engineer accounts, control who can see and do what, and keep the audit trail.',
    screenIds: ['commandDeck', 'aircraft', 'adminPanel', 'sales', 'inventory', 'toolsManuals', 'sensAI'],
  },
  {
    id: 'platform',
    label: 'Platform Owner',
    emoji: '🗼',
    who: 'Rilwan and Promise only. Full access to everything including the Control Tower — the master console for managing all client organisations on the platform.',
    screenIds: ['commandDeck', 'aircraft', 'logFlight', 'raiseDefect', 'components', 'fleetPlanning', 'logbook', 'amp', 'adsb', 'mel', 'reliability', 'configuration', 'workOrders', 'inventory', 'toolsManuals', 'sales', 'amplification', 'structural', 'ageing', 'adminPanel', 'controlTower', 'sensAI'],
  },
];

// ─── Screen Card ──────────────────────────────────────────────────────────────

const ScreenCard: React.FC<{ screen: ScreenSection }> = ({ screen }) => {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="screen-card">
      <button className="screen-card-header" onClick={() => setExpanded(e => !e)}>
        <span className="screen-emoji">{screen.emoji}</span>
        <span className="screen-title">{screen.title}</span>
        <span className="screen-route">{screen.route}</span>
        <span className="screen-chevron">{expanded ? '▲' : '▼'}</span>
      </button>

      {expanded && (
        <div className="screen-body">
          <p className="screen-what">{screen.whatItIs}</p>

          <h4>What you'll see</h4>
          <ul className="screen-list">
            {screen.whatYouSee.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>

          {screen.howDerived && (
            <>
              <h4>Where the numbers come from</h4>
              <p className="screen-derived">{screen.howDerived}</p>
            </>
          )}

          <h4>Clickables & terms explained</h4>
          <div className="infotips-grid">
            {screen.infotips.map((tip, i) => (
              <div key={i} className="infotip-row">
                <span className="infotip-label">{tip.label}</span>
                <Tip text={tip.tip} />
                <span className="infotip-desc">{tip.tip}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ─── Main page ────────────────────────────────────────────────────────────────

const HowItWorks: React.FC = () => {
  const [activeRole, setActiveRole] = useState<string>('engineer');

  const role = ROLES.find(r => r.id === activeRole)!;
  const screens = role.screenIds.map(id => SCREENS[id]).filter(Boolean);

  return (
    <div className="how-it-works">
      {/* ── Page Header ── */}
      <div className="hiw-header">
        <h1>How AirSENS Works</h1>
        <p className="hiw-subtitle">
          A plain-language guide to every page in the app — what you're looking at,
          where the numbers come from, and what every button does.
          Written by Rilwan Olowu.
        </p>
      </div>

      {/* ── Role Tabs ── */}
      <div className="role-tabs" role="tablist" aria-label="Select your role">
        {ROLES.map(r => (
          <button
            key={r.id}
            role="tab"
            aria-selected={activeRole === r.id}
            className={`role-tab ${activeRole === r.id ? 'active' : ''}`}
            onClick={() => setActiveRole(r.id)}
          >
            <span className="role-tab-emoji">{r.emoji}</span>
            <span>{r.label}</span>
          </button>
        ))}
      </div>

      {/* ── Role intro ── */}
      <div className="role-intro">
        <span className="role-intro-emoji">{role.emoji}</span>
        <p>{role.who}</p>
      </div>

      {/* ── Screen list ── */}
      <div className="screens-list">
        <p className="screens-count">
          {screens.length} page{screens.length !== 1 ? 's' : ''} for this role — click any to expand
        </p>
        {screens.map(screen => (
          <ScreenCard key={screen.route + screen.title} screen={screen} />
        ))}
      </div>

      {/* ── Footer ── */}
      <div className="hiw-footer">
        <p>
          Questions? Ask <strong>SENS</strong> — click the cyan button in the bottom-right corner
          of any screen. Or email us at{' '}
          <a href="mailto:karib.aerospace@outlook.com">karib.aerospace@outlook.com</a>
        </p>
      </div>

      {/* ── Styles ── */}
      <style>{`
        .how-it-works {
          max-width: 900px;
          margin: 0 auto;
          padding: 2rem 1.5rem 4rem;
          color: var(--text-primary, #e8eaf0);
          font-family: var(--font-sans, 'Sora', sans-serif);
        }

        /* Header */
        .hiw-header { margin-bottom: 2rem; }
        .hiw-header h1 {
          font-size: 1.9rem;
          font-weight: 700;
          color: var(--cyan, #2fe6e0);
          margin: 0 0 0.5rem;
        }
        .hiw-subtitle {
          color: var(--text-secondary, #9ea8c0);
          font-size: 0.95rem;
          line-height: 1.6;
          margin: 0;
        }

        /* Role tabs */
        .role-tabs {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
          margin-bottom: 1.25rem;
        }
        .role-tab {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.5rem 1rem;
          border-radius: 2rem;
          border: 1.5px solid var(--border, #1e2540);
          background: var(--bg-panel, #080b14);
          color: var(--text-secondary, #9ea8c0);
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.15s;
        }
        .role-tab:hover {
          border-color: var(--cyan, #2fe6e0);
          color: var(--cyan, #2fe6e0);
        }
        .role-tab.active {
          background: rgba(47, 230, 224, 0.12);
          border-color: var(--cyan, #2fe6e0);
          color: var(--cyan, #2fe6e0);
        }
        .role-tab-emoji { font-size: 1rem; }

        /* Role intro */
        .role-intro {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
          padding: 1rem 1.25rem;
          background: rgba(47, 230, 224, 0.06);
          border-left: 3px solid var(--cyan, #2fe6e0);
          border-radius: 0 0.5rem 0.5rem 0;
          margin-bottom: 1.75rem;
        }
        .role-intro-emoji { font-size: 1.5rem; line-height: 1.4; }
        .role-intro p { margin: 0; line-height: 1.65; font-size: 0.9rem; }

        /* Screens list */
        .screens-count {
          font-size: 0.8rem;
          color: var(--text-muted, #5a6480);
          margin: 0 0 0.75rem;
        }
        .screens-list { display: flex; flex-direction: column; gap: 0.75rem; }

        /* Screen card */
        .screen-card {
          border: 1px solid var(--border, #1e2540);
          border-radius: 0.75rem;
          background: var(--bg-panel, #080b14);
          overflow: hidden;
          transition: border-color 0.15s;
        }
        .screen-card:hover { border-color: rgba(47, 230, 224, 0.3); }

        .screen-card-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          width: 100%;
          padding: 1rem 1.25rem;
          background: none;
          border: none;
          cursor: pointer;
          text-align: left;
        }
        .screen-emoji { font-size: 1.3rem; flex-shrink: 0; }
        .screen-title {
          font-weight: 600;
          font-size: 0.95rem;
          color: var(--text-primary, #e8eaf0);
          flex: 1;
        }
        .screen-route {
          font-size: 0.75rem;
          color: var(--cyan, #2fe6e0);
          font-family: var(--font-mono, 'JetBrains Mono', monospace);
          opacity: 0.8;
        }
        .screen-chevron {
          font-size: 0.7rem;
          color: var(--text-muted, #5a6480);
          margin-left: 0.5rem;
        }

        /* Screen body */
        .screen-body {
          padding: 0 1.25rem 1.25rem;
          border-top: 1px solid var(--border, #1e2540);
        }
        .screen-what {
          font-size: 0.9rem;
          line-height: 1.7;
          color: var(--text-secondary, #9ea8c0);
          margin: 1rem 0;
        }
        .screen-body h4 {
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: var(--text-muted, #5a6480);
          margin: 1.25rem 0 0.5rem;
        }
        .screen-list {
          margin: 0;
          padding-left: 1.25rem;
        }
        .screen-list li {
          font-size: 0.875rem;
          line-height: 1.65;
          color: var(--text-secondary, #9ea8c0);
          margin-bottom: 0.3rem;
        }
        .screen-derived {
          font-size: 0.875rem;
          line-height: 1.7;
          color: var(--text-secondary, #9ea8c0);
          margin: 0;
        }

        /* Infotips grid */
        .infotips-grid { display: flex; flex-direction: column; gap: 0.5rem; }
        .infotip-row {
          display: flex;
          align-items: flex-start;
          gap: 0.5rem;
          padding: 0.5rem 0.75rem;
          background: rgba(255,255,255,0.03);
          border-radius: 0.4rem;
        }
        .infotip-label {
          font-weight: 600;
          font-size: 0.8rem;
          color: var(--text-primary, #e8eaf0);
          min-width: 140px;
          flex-shrink: 0;
        }
        .infotip-desc {
          font-size: 0.8rem;
          color: var(--text-secondary, #9ea8c0);
          line-height: 1.55;
        }

        /* Tooltip */
        .tip-wrap { position: relative; display: inline-flex; align-items: center; }
        .tip-btn {
          background: none;
          border: none;
          cursor: pointer;
          font-size: 0.85rem;
          padding: 0 0.2rem;
          line-height: 1;
          opacity: 0.6;
        }
        .tip-btn:hover { opacity: 1; }
        .tip-bubble {
          position: absolute;
          bottom: calc(100% + 6px);
          left: 50%;
          transform: translateX(-50%);
          background: var(--bg-deep, #05070d);
          border: 1px solid var(--cyan, #2fe6e0);
          border-radius: 0.5rem;
          padding: 0.6rem 0.75rem;
          font-size: 0.78rem;
          line-height: 1.55;
          color: var(--text-secondary, #9ea8c0);
          white-space: normal;
          width: 240px;
          z-index: 100;
          box-shadow: 0 4px 20px rgba(0,0,0,0.5);
        }
        .tip-close {
          display: block;
          margin-top: 0.4rem;
          background: none;
          border: none;
          color: var(--text-muted, #5a6480);
          font-size: 0.7rem;
          cursor: pointer;
          text-align: right;
          width: 100%;
        }

        /* Footer */
        .hiw-footer {
          margin-top: 3rem;
          padding-top: 1.5rem;
          border-top: 1px solid var(--border, #1e2540);
          font-size: 0.875rem;
          color: var(--text-muted, #5a6480);
          text-align: center;
        }
        .hiw-footer a { color: var(--cyan, #2fe6e0); }

        /* Responsive */
        @media (max-width: 600px) {
          .screen-route { display: none; }
          .infotip-label { min-width: 110px; }
          .tip-bubble { width: 200px; }
        }
      `}</style>
    </div>
  );
};

export default HowItWorks;
