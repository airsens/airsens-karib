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
      "This is the first thing you see when you sign in. Think of it as your morning briefing board: a live snapshot of your fleet right now.",
    whatYouSee: [
      "Six number cards across the top: Fleet Size, Aircraft on Ground (AOG), Open Work Orders, Open Defects, Low Stock Items and AD / SB Open",
      "A line chart of how many hours your fleet flew each day over the last 30 days that have flights",
      "A ring showing how many aircraft are Airworthy, Due Soon, Overdue or AOG",
      "A Priority Aircraft table with up to six aircraft that need you first. Grounded (AOG) aircraft are always at the top",
      "A bar chart called Work Order Pipeline, with one bar for each stage of your maintenance jobs",
    ],
    howDerived:
      "Nothing on this page is typed in by hand. The numbers are counted from the records already in AirSENS. Log a flight and the utilisation chart updates. Raise a safety-critical defect and the AOG count goes up. Move a work order and the pipeline changes. AD / SB Open counts the list on the AD / SB page, which starts as a sample list. Low Stock Items counts the same parts list as the Inventory page.",
    infotips: [
      { label: 'Fleet Size', tip: "How many aircraft are on your register. The small line under it says how many of them are Airworthy right now." },
      { label: 'Aircraft on Ground (AOG)', tip: "Aircraft that cannot fly until something is fixed. An aircraft becomes AOG when a safety-critical defect (MEL Category A) is raised, and comes off AOG when the last open Category A defect is closed. Zero is what you want. Anything above zero shows in red." },
      { label: 'Open Work Orders', tip: "Every maintenance job that is not Closed, so Backlog, Planned, In Progress and QA all count. The small line says how many carry AOG priority." },
      { label: 'Open Defects', tip: "Faults that have been raised and not yet closed. The small line is how many of them were rated Critical when they were raised. A defect is closed with the Rectify button on the MEL page." },
      { label: 'Low Stock Items', tip: "Parts where the quantity on the shelf is below the minimum you set. These are the ones to re-order. It counts the same parts list as the Inventory page, so adding a part or changing a quantity moves it." },
      { label: 'AD / SB Open', tip: "Airworthiness Directives and Service Bulletins that are not marked Complied or N/A. Open and In-work notices both count. It counts the list on the AD / SB page." },
      { label: 'Fleet Utilization chart', tip: "A line chart of block hours flown per day by the whole fleet, for the latest 30 days that have flights in them. A day with no logged flights is simply not shown. Hover over a point for the exact figure." },
      { label: 'Fleet Status ring', tip: "Green is Airworthy, amber is Due Soon, orange is Overdue and red is AOG, with the number of aircraft in each. A group with no aircraft is left out of the ring." },
      { label: 'Priority Aircraft table', tip: "AOG aircraft first, then the rest in order of whose next scheduled check is due soonest. It shows up to six. Click a row, or View all, to open the Aircraft page." },
      { label: 'Work Order Pipeline', tip: "One bar for each stage: backlog, planned, in-progress, qa and closed. A long backlog bar means work is piling up before it gets planned. Closed jobs are included, so the closed bar only grows." },
    ],
  },

  aircraft: {
    title: 'Aircraft',
    route: '/aircraft',
    emoji: '✈️',
    whatItIs:
      "Your whole fleet register in one place. Every aircraft you look after is listed with its current status. Click any aircraft to open a side panel with everything about it.",
    whatYouSee: [
      "A table with registration, model, owner, base, total hours, cycles, next check and a status badge",
      "Filter buttons at the top: All, Airworthy, Due Soon, Overdue and AOG",
      "When you click an aircraft, a side panel opens with its engines, maintenance countdowns, open work orders, open defects and installed components",
    ],
    howDerived:
      "After every flight you log, AirSENS rechecks the aircraft's maintenance countdowns. If any task is past due the status becomes Overdue. If any task has less than 15% of its interval left it becomes Due Soon. Otherwise it is Airworthy. AOG works differently: it is set when a safety-critical defect (MEL Category A) is raised, and it stays until the last open Category A defect is closed on the MEL page.",
    infotips: [
      { label: 'Registration', tip: "The tail number, the aircraft's unique identity (for example 9Y-JOY). It is how everyone refers to that one aeroplane." },
      { label: 'Total Hrs', tip: "Total hours the airframe has flown since new. Every time a flight is logged, its block hours are added. It only ever goes up." },
      { label: 'Cycles', tip: "Total take-off and landing pairs. Every logged flight adds its cycles. Some parts and structure wear by cycles rather than hours, so this number matters." },
      { label: 'Next Check', tip: "The next scheduled check, such as an A-Check or C-Check, and the date it is due. The Fleet Planning page uses these same dates." },
      { label: 'Status badge', tip: "Airworthy (green) means fit to fly. Due Soon (amber) means a task has less than 15% of its interval left. Overdue (red) means a task is past due. AOG (red) means the aircraft is on the ground because of a Category A defect." },
      { label: 'Log Flight / Hours and Raise Defect buttons (in panel)', tip: "Log Flight / Hours opens the Electronic Tech Log. Raise Defect opens the defect form. A button is greyed out when your login does not have permission for it. Hover over it to see why." },
      { label: 'Maintenance Program, Next Due (in panel)', tip: "A countdown for each routine task on that aircraft. A full bar means the task was only just done. The bar turns amber when less than 15% is left, and red with the word OVERDUE when it is past due. The most urgent task is listed first." },
      { label: 'Open Defects (in panel)', tip: "Faults on this aircraft that have not been closed. Each shows its ATA chapter, a description and its MEL category." },
      { label: 'Installed Components (in panel)', tip: "Some of the parts fitted to this aircraft, with part number and a status tag. Only the first six are shown here. Open the Components page for the whole list and the life remaining." },
    ],
  },

  logFlight: {
    title: 'Log Flight (Electronic Tech Log)',
    route: 'Opens as a panel from the Aircraft page',
    emoji: '📋',
    whatItIs:
      "This is where you record a flight that has just happened. It replaces the paper tech log. When you finish, AirSENS adds the flight to the Logbook, adds its hours and cycles to the aircraft, its engines and its installed components, and then rechecks the maintenance countdowns.",
    whatYouSee: [
      "Three steps shown across the top: flight details, captain sign-off and engineer countersignature",
      "A form with Date, From, To (airport codes), Block Hours, Landings / Cycles, Payload (kg) and Load Factor (%)",
      "An After this entry preview showing what the aircraft's hours and cycles will become once you save",
      "A Skip signatures shortcut that saves the flight straight away",
    ],
    howDerived:
      "Block hours are added to the airframe, to each engine and to every installed component. Cycles are added to the airframe and the engines. AirSENS then rechecks every maintenance task, so the aircraft status can change. If a task drops below 15% remaining and has no open work order, AirSENS creates one in Backlog marked [AUTO]. The captain and engineer sign-off is a demo for now: AirSENS only checks that a name is entered and the PIN has at least 4 digits, and neither is stored with the flight.",
    infotips: [
      { label: 'From / To', tip: "The airports the flight took off from and landed at, picked from a list of codes. They are four-letter international codes, for example TTPP is Piarco in Trinidad. From starts as the aircraft's home base." },
      { label: 'Block Hours', tip: "How long the flight lasted from leaving the gate to parking at the other end, not just the time in the air. It must be more than zero. This number is added to the airframe, engine and component hours." },
      { label: 'Landings / Cycles', tip: "How many take-offs and landings the flight had. One take-off plus one landing is one cycle. It is added to the airframe and engine cycles." },
      { label: 'Payload (kg)', tip: "The weight of passengers and cargo carried, in kilograms. It is saved with the flight in the Logbook." },
      { label: 'Load Factor (%)', tip: "How full the aircraft was. You type it as a percentage, for example 80, and AirSENS saves it as 0.80 with the flight." },
      { label: 'After this entry', tip: "A preview of the new airframe hours, cycles and engine hours before you commit. Nothing is saved until you finish." },
      { label: 'Signatures (demo)', tip: "The captain signs, then you countersign as the engineer who is logged in. For now the names and PINs are not stored with the flight, so a signed entry and a skipped entry look the same in the Logbook." },
      { label: '[AUTO] work orders', tip: "Work orders that start with [AUTO] were created by AirSENS itself, because a maintenance task on that aircraft fell below 15% remaining after the flight was logged." },
    ],
  },

  raiseDefect: {
    title: 'Raise Defect',
    route: 'Opens as a panel from the Aircraft page',
    emoji: '⚠️',
    whatItIs:
      "Use this to report a fault on an aircraft. You say how serious it is, and AirSENS works out the MEL category, which is the deadline for fixing it.",
    whatYouSee: [
      "A form with ATA Chapter (the system the fault is in), Description, Severity (Minor, Major or Critical) and a Safety-critical tick box",
      "A coloured box at the bottom that shows the MEL category and the time allowed to fix it, updating as you change the form",
    ],
    howDerived:
      "The MEL (Minimum Equipment List) says which faults an aircraft may fly with and for how long. AirSENS decides the category only from your severity and the safety-critical box. It does not read the description. Safety-critical ticked gives Category A, immediate, and the aircraft becomes AOG. Otherwise Critical gives Category B (3 days), Major gives Category C (10 days) and Minor gives Category D (120 days).",
    infotips: [
      { label: 'ATA Chapter', tip: "The standard way the aviation world numbers aircraft systems. For example 21 is Air Conditioning, 32 is Landing Gear and 72 is Engine. It is saved with the defect so you can later see which systems give you the most trouble." },
      { label: 'Description', tip: "Your own words about what is wrong. It cannot be empty. It is saved exactly as typed and is not used to decide the category." },
      { label: 'Severity', tip: "Minor is small and does not affect flying. Major is a real problem that needs fixing soon. Critical is serious. Severity drives the category: Critical gives B, Major gives C and Minor gives D." },
      { label: 'Safety-critical system', tip: "Tick this when the fault is in something the aircraft cannot safely fly without. A ticked box always gives Category A whatever the severity is." },
      { label: 'MEL category box', tip: "Category A is immediate and grounds the aircraft. B is 3 days, C is 10 days and D is 120 days. The category cannot be changed by hand." },
      { label: 'AOG result', tip: "A Category A defect makes the aircraft AOG. It then shows at the top of the Command Deck priority table, and stays AOG until the last open Category A defect is closed on the MEL page." },
    ],
  },

  components: {
    title: 'Components',
    route: '/components',
    emoji: '🔧',
    whatItIs:
      "A list of the parts fitted to an aircraft, with how much life each one has used. Think of an engine as a big part with smaller parts inside it.",
    whatYouSee: [
      "An aircraft picker at the top",
      "A table with Component, Part No., Serial, Position, Life / Overhaul and Status. Big assemblies sit at the left and the parts inside them are tucked under them. Click the small arrow on a row to open it",
      "An Install Component button. It opens a side panel to fit a part to the chosen aircraft. Clicking a row opens that part's details, where you can take it off the aircraft",
    ],
    howDerived:
      "Every time a flight is logged, its hours are added to the installed parts, which is how the life bars move on their own. You never update component hours by hand.",
    infotips: [
      { label: 'Component tree', tip: "A small arrow means there are parts inside. Click the small arrow to open or close them. Click the row itself for the part's details. Parts inside are shown a little further to the right, like folders in a file list." },
      { label: 'Part No. and Serial', tip: "The part number is the manufacturer's code for that type of part. The serial number is the identity of this one physical part. Two parts can share a part number but never a serial number." },
      { label: 'Position', tip: "Where on the aircraft the part is fitted, for example engine 1 or the left wing." },
      { label: 'Life / Overhaul bar', tip: "How much of the part's allowed life is used. The bar is cyan at first, amber above 65% used and red above 85% used. A part with no limit shows the infinity sign." },
      { label: 'Life limit and TBO', tip: "Some parts have a hard life limit and must be thrown away at that point. Others have a Time Between Overhauls (TBO) and go for overhaul when they reach it. AirSENS measures hours since new against the limit, or hours since overhaul against the TBO." },
      { label: 'Status', tip: "The condition label for the part, using the same colours as the aircraft status." },
    ],
  },

  fleetPlanning: {
    title: 'Fleet Planning',
    route: '/fleet-planning',
    emoji: '📅',
    whatItIs:
      "A look ahead. It shows which aircraft are due for their next maintenance check over the coming weeks, so you can plan hangar space, people and parts before it becomes urgent.",
    whatYouSee: [
      "Buttons for 30, 60 or 90 days to choose how far ahead to look",
      "A timeline ruler across the top (+0d, +15d, +30d and so on) with one row for each aircraft",
      "One coloured bar per aircraft, showing the name of its next check and how many days away it is",
    ],
    howDerived:
      "AirSENS takes the due date of each aircraft's next check and works out how many days from today that is. Only aircraft whose next check falls inside the window you chose are shown, plus any that are already overdue. The bar's position is those days divided by the window.",
    infotips: [
      { label: '30 / 60 / 90 days', tip: "How far ahead you want to look. 30 days is a close-up. 90 days is the bigger picture." },
      { label: 'Ruler', tip: "The ruler counts days from today. Faint vertical lines are 15 days apart." },
      { label: 'Cyan bar', tip: "The check is not urgent yet." },
      { label: 'Amber bar', tip: "The check is due in 14 days or less. Start lining up people and parts." },
      { label: 'Red bar', tip: "The check is overdue, or the aircraft is AOG. An overdue aircraft sits at the far left edge and the bar says how many days late it is." },
      { label: 'Event count', tip: "The tag at the top right says how many aircraft are listed in the window you chose." },
    ],
  },

  logbook: {
    title: 'Logbook & Ops',
    route: '/logbook',
    emoji: '📒',
    whatItIs:
      "The record of every flight your aircraft have flown. It is the history that feeds the Reliability, Structural and Amplification pages.",
    whatYouSee: [
      "A line chart of fleet flying hours per day for the latest 30 days that have flights",
      "A Recent Flights table of up to 40 flights with Date, Aircraft, Route, Block Hrs, Cycles, Payload and Load Factor",
      "CSV and PDF buttons that export every flight, not only the 40 shown",
    ],
    howDerived:
      "You do not type flights in here. Log a flight from an aircraft's panel and it appears at the top of this table straight away. There is no edit or delete button for flights in the app. The PDF has the Karib Aerospace header on it.",
    infotips: [
      { label: 'Block Hrs', tip: "The length of the flight from leaving the gate to parking at the other end." },
      { label: 'Cycles', tip: "Take-off and landing pairs on that flight. Usually 1 per leg." },
      { label: 'Payload', tip: "Weight of passengers and cargo, in kilograms." },
      { label: 'Load Factor', tip: "How full the aircraft was. 100% is completely full." },
      { label: 'CSV Export', tip: "Downloads every flight as a spreadsheet file you can open in Excel or Google Sheets." },
      { label: 'PDF Export', tip: "Downloads a formatted report of every flight with the Karib Aerospace header." },
    ],
  },

  amp: {
    title: 'Maintenance Programme (AMP)',
    route: '/amp',
    emoji: '📐',
    whatItIs:
      "The Aircraft Maintenance Programme (AMP) is the plan of routine maintenance for your aircraft. It is built from the manufacturer's Maintenance Planning Document (MPD), which lists every task and how often it must be done.",
    whatYouSee: [
      "A table of MPD tasks with Task Ref, Description, Interval, Revision, Fleet Compliance and Status",
      "Assign Task, which opens a work order for a programme task on an aircraft (or click a current task row), and Compare Rev, which lists what each revision holds",
    ],
    howDerived:
      "For now this page runs on a sample list of six tasks built into the app, and Fleet Compliance is a stored number, not worked out live. The live countdown for each aircraft is in the Maintenance Program list inside that aircraft's panel on the Aircraft page.",
    infotips: [
      { label: 'Task Ref', tip: "The manufacturer's number for the task. The first two digits are the ATA chapter, the system it belongs to." },
      { label: 'Interval', tip: "How often the task repeats. FH is flight hours, FC is flight cycles and MO is months. So 600 FH means every 600 hours flown." },
      { label: 'Revision', tip: "Which version of the planning document the task comes from. The newest revision is the one in force." },
      { label: 'Fleet Compliance', tip: "How much of your fleet is up to date on the task. Above 90% is green, above 75% is amber and lower is red." },
      { label: 'Status', tip: "Current means the task applies today. Superseded means a newer revision replaced it." },
    ],
  },

  adsb: {
    title: 'AD / SB Tracking',
    route: '/adsb',
    emoji: '📜',
    whatItIs:
      "Airworthiness Directives (ADs) are legal orders from an aviation authority. Service Bulletins (SBs) are advice from the manufacturer. This page tracks every notice and how far your fleet has got with each one.",
    whatYouSee: [
      "Filter buttons: All, AD and SB",
      "A table with Reference, Subject, Authority, Class, Issued, Rev, Compliance and Status",
      "CSV and PDF export buttons that follow the filter you choose",
      "Add Directive, which opens a side panel to add a new notice. Click any row to see its details and update its status and compliance",
    ],
    howDerived:
      "The page starts with a sample list. Notices you add or update are kept in this browser. The compliance percentage is a figure you enter on each notice, not worked out from your aircraft. The Command Deck counts every notice that is not Complied or N/A as open.",
    infotips: [
      { label: 'AD (Airworthiness Directive)', tip: "A legal order from an aviation authority. Mandatory ADs show in red in the Class column. They must be done for the aircraft to fly legally." },
      { label: 'SB (Service Bulletin)', tip: "A manufacturer's recommended inspection or modification. Often best practice but not always legally required." },
      { label: 'Authority', tip: "Who issued it: EASA (European regulator), FAA (American regulator) or OEM (the aircraft or engine manufacturer)." },
      { label: 'Rev', tip: "Which version of the notice this is. The letter goes up each time it is updated. A dash means the original." },
      { label: 'Compliance', tip: "A bar and a percentage. 100% is green. Above 60% is amber. 60% or below is red." },
      { label: 'Status', tip: "Complied (green) means all done. In-work (amber) means started. Open (red) means nothing done yet. N/A means it does not apply to your fleet." },
    ],
  },

  mel: {
    title: 'MEL (Minimum Equipment List)',
    route: '/mel',
    emoji: '🔴',
    whatItIs:
      "The MEL is the approved list of things that may be broken while an aircraft still flies, and for how long. This page shows every open defect that has an MEL category, so you can see what is being carried and when it must be fixed.",
    whatYouSee: [
      "Four counters for Category A, B, C and D",
      "A table of Active MEL Items with Ref, ATA, Description, Cat, Aircraft, Reported By and Rectify By",
      "A Rectify button on each row, shown only if your login is allowed to edit MEL",
    ],
    howDerived:
      "This page has no list of its own. It is built from the defects raised on the aircraft: any defect that is not closed and has a category appears here. The Rectify By date is the day the defect was raised plus the allowed days for its category (3, 10 or 120). Category A always says Immediate. The date turns red when it has passed.",
    infotips: [
      { label: 'Category A', tip: "Safety-critical faults. Each one grounds its aircraft (AOG) until it is fixed." },
      { label: 'Category B', tip: "Must be fixed within 3 days. A defect gets B when it was raised as Critical but not marked safety-critical." },
      { label: 'Category C', tip: "Must be fixed within 10 days. A defect gets C when it was raised as Major." },
      { label: 'Category D', tip: "Can wait up to 120 days. A defect gets D when it was raised as Minor." },
      { label: 'Ref', tip: "The MEL reference, made up automatically when the defect is raised from its ATA chapter and a random number." },
      { label: 'Rectify button', tip: "Press it when the defect has been fixed. It closes the defect and takes it off this list. If it was the last open Category A defect on that aircraft, the AOG status is cleared." },
    ],
  },

  reliability: {
    title: 'Reliability',
    route: '/reliability',
    emoji: '📊',
    whatItIs:
      "This page answers one question: how dependable is my fleet, and where are the problems? It looks back over your defects, flights and components to spot patterns.",
    whatYouSee: [
      "Four number cards: Dispatch Reliability, Open Defects, Critical Defects and Tracked Components",
      "Defects by ATA Chapter, a bar chart of which systems give the most trouble",
      "A Defect Trend line with five points, W1 to W5",
      "MTBUR by Component Family, a bar chart of the top 8 part types",
      "Buttons to export everything as Excel (CSV) or PDF",
    ],
    howDerived:
      "Everything is worked out from the defects, flights and components already in AirSENS. Dispatch Reliability looks at the last 90 days of flying, counted back from the most recent flight logged. It is 1 minus (Critical defects raised in that window divided by flights logged in that window), so 2 Critical defects over 100 flights gives 98%. A Critical defect still counts after it is closed. The trend groups defects by day of the month (days 1 to 7 are W1, 8 to 14 are W2 and so on), not by calendar week. MTBUR is a simple stand-in, so treat it as a rough guide.",
    infotips: [
      { label: 'Dispatch Reliability', tip: "How often your aircraft go out without a serious fault getting in the way. Higher is better." },
      { label: 'Open Defects and Critical Defects', tip: "Open Defects counts every defect not yet closed. Critical Defects counts the open ones that were rated Critical." },
      { label: 'Tracked Components', tip: "How many parts AirSENS keeps life records for, across all aircraft." },
      { label: 'Defects by ATA Chapter', tip: "Counts every defect on record, open and closed, by its ATA chapter. A tall bar is a system that keeps going wrong." },
      { label: 'Defect Trend', tip: "Whether faults are being raised more or less often as the month goes on. A rising line means more faults. It mixes all months together." },
      { label: 'MTBUR by Component Family', tip: "MTBUR means Mean Time Between Unscheduled Removals. Here it is worked out as the hours since overhaul added up for each part type, divided by how many of that part there are. It does not use real removal records yet." },
      { label: 'CSV and PDF exports', tip: "CSV opens in Excel. The PDF has the Karib Aerospace header." },
    ],
  },

  configuration: {
    title: 'Configuration',
    route: '/configuration',
    emoji: '🔩',
    whatItIs:
      "Configuration means exactly what is fitted to an aircraft and how that has changed over its life. An aircraft is never quite as it left the factory, because of modifications and upgrades.",
    whatYouSee: [
      "An aircraft picker",
      "A timeline: As-Designed, As-Built, two example modifications and As-Maintained",
    ],
    howDerived:
      "This page is a sample for now. The timeline is the same for every aircraft apart from the registration on the last line, and you cannot add modifications yet. Real entries will come from each aircraft's modification records.",
    infotips: [
      { label: 'As-Designed', tip: "What the manufacturer planned." },
      { label: 'As-Built', tip: "What was actually built, with the customer's options." },
      { label: 'Mod (SB or STC)', tip: "A later change. SB is a Service Bulletin. STC is a Supplemental Type Certificate, an approved upgrade." },
      { label: 'As-Maintained', tip: "The aircraft as it is today." },
      { label: 'Dot colours', tip: "A grey dot is a locked step, a green dot is an applied modification and a glowing cyan dot is the current state." },
    ],
  },

  workOrders: {
    title: 'Work Orders',
    route: '/work-orders',
    emoji: '🛠️',
    whatItIs:
      "The maintenance job board. A work order is one maintenance job, for example replacing a pump. Each job is a card, and each column is a stage from not started to finished.",
    whatYouSee: [
      "Five columns: Backlog, Planned, In Progress, QA / Sign-off and Closed",
      "Each card shows the job number and priority, the title, the aircraft, a progress bar, who is doing it, the zone, hours used out of estimated, and tasks done out of total",
      "A New Work Order button, and CSV and PDF buttons that export the jobs that are not closed",
    ],
    howDerived:
      "Click any card to open the full job on the right: the aircraft and its status, dates and days left, task and hour progress, who has it, and the open defects on that aircraft. If your login is allowed to edit work orders, you can also drag a card from one column to the next, or use the buttons in that panel to move it, tick off a task, log hours or change who has it. The stage changes at once and the Command Deck pipeline updates. New jobs start in Backlog. AirSENS also creates jobs itself: when a maintenance task on an aircraft falls below 15% remaining after a flight is logged, it adds a Backlog job starting with [AUTO]. The progress bar is tasks done divided by total tasks, and dragging a job to Closed marks all its tasks done.",
    infotips: [
      { label: 'Backlog', tip: "Jobs raised but not yet scheduled. A long backlog means work is piling up faster than you plan it." },
      { label: 'Planned', tip: "Jobs that have a plan, such as people, parts or a slot in the hangar, but have not started." },
      { label: 'In Progress', tip: "Jobs the engineers are working on right now." },
      { label: 'QA / Sign-off', tip: "Work that is finished but waiting for a qualified person to check and sign it off." },
      { label: 'Closed', tip: "Jobs that are completely done. They stay on the board and are left out of the exports and the Open Work Orders count." },
      { label: 'Drag and drop', tip: "Drag a card to move it to another stage. You need permission to write to Work Orders." },
      { label: 'Priority tag', tip: "Low, Medium, High or AOG. AOG and High show in red, Med in amber and Low in grey. AOG means an aircraft is on the ground because of this job." },
      { label: 'Man-hours', tip: "People-hours, not clock hours. Two engineers working 4 hours is 8 man-hours. The card shows hours used out of the estimate." },
      { label: 'New Work Order form', tip: "Choose the aircraft, give it a title (the only required field), then type, priority, estimated man-hours, due date, assignee and zone. The job is saved in Backlog." },
    ],
  },

  inventory: {
    title: 'Inventory',
    route: '/inventory',
    emoji: '📦',
    whatItIs:
      "Your parts store on one screen: what you have, where it sits, what it costs and whether you are running low.",
    whatYouSee: [
      "A table with Part No., Description, Category, Location, Qty, Min, Unit Cost, Shelf Life and Status",
      "A red banner at the top when some parts are below their minimum",
      "CSV and PDF export buttons",
    ],
    howDerived:
      "The parts list starts with a sample catalogue. Add Part adds a new line to it at once (a part number already in the list is refused), and the Command Deck Low Stock number, the search box and the bell all use the same list. Quantities do not change by themselves when work is done. Status is worked out by comparing Qty with Min for each part: below the minimum is Reorder, otherwise In Stock.",
    infotips: [
      { label: 'Part No.', tip: "The manufacturer's code for the part. It is what you use to order or identify it." },
      { label: 'Category', tip: "The kind of stock: Consumable (used up), Rotable (repaired and reused), Tooling or Chemical." },
      { label: 'Location', tip: "Where to find it in the store, written as aisle, shelf and slot, for example B-3-22." },
      { label: 'Qty and Min', tip: "Qty is how many are on the shelf. Min is the least you want to keep. Qty turns red when it is below Min." },
      { label: 'Unit Cost', tip: "What one piece costs, in US dollars." },
      { label: 'Shelf Life', tip: "The date after which the part should no longer be used, for items that expire such as sealants and chemicals. It turns amber when the date is within 30 days or has passed. A dash means it never expires." },
      { label: 'Status', tip: "Reorder (red) means Qty is below Min. In Stock (green) means you have enough." },
    ],
  },

  toolsManuals: {
    title: 'Tools & Manuals',
    route: '/tools-manuals',
    emoji: '📚',
    whatItIs:
      "A register of the tools, ground equipment and manuals you use for maintenance. Tools must be checked against a standard (calibrated) on a schedule, or the work done with them cannot be trusted.",
    whatYouSee: [
      "A table with ID, Name, Type, Calibration Due and Status",
      "An Add Resource button, and every row can be clicked to open its full details on the right",
    ],
    howDerived:
      "The list starts with a sample set. Add Resource adds a tool, equipment item or manual with the next free number. The Status is worked out from the calibration date: more than 30 days away is Serviceable, 30 days or fewer is Cal Due, and a date in the past is Out of Cal. Manuals are always Serviceable. In a tool's panel, Record calibration done today restarts its clock. Document upload and version tracking are not in the app yet.",
    infotips: [
      { label: 'ID', tip: "Your own reference for the item. TL is a tool or equipment and MN is a manual." },
      { label: 'Type', tip: "Tool is a hand or test tool. GSE is Ground Support Equipment, the bigger gear such as jacks and test rigs. Manual is a technical document." },
      { label: 'Calibration Due', tip: "The date the tool next has to be checked and certified. Manuals show a dash because they are not calibrated." },
      { label: 'Status', tip: "Serviceable (green) is fine to use. Cal Due (amber) means a calibration is coming up. Out of Cal (red) means it is overdue and must not be used." },
    ],
  },

  sales: {
    title: 'Sales & Invoice',
    route: '/sales',
    emoji: '💼',
    whatItIs:
      "Your money page for the MRO (Maintenance, Repair and Overhaul) side of the business: quotations you have sent, invoices, and what clients still owe.",
    whatYouSee: [
      "Three number cards: Revenue (Paid), Outstanding and Open Quotes",
      "A table with Document, Client, Date, Amount, Currency and Status",
      "A New Quotation button, and every row can be clicked to open the full document on the right",
    ],
    howDerived:
      "The list starts with a sample set. New Quotation creates a quote with the next QUO number from the client, currency, dates and line items you enter, and its total is quantity times unit price added up. In a document's panel, Accepted turns a quote into an invoice with a new INV number, and an invoice can be marked paid or overdue. Revenue (Paid) adds up the documents marked Paid. Outstanding adds up those marked Sent or Overdue. Open Quotes counts the documents marked Quote. Totals are kept one currency at a time. The big figure is in dollars and any euro total is shown separately beneath it, because AirSENS holds no exchange rate.",
    infotips: [
      { label: 'Document', tip: "The document number. INV is an invoice and QUO is a quotation." },
      { label: 'Currency', tip: "USD is US dollars. EUR is euros." },
      { label: 'Status', tip: "Paid (green) means the money is in. Sent (amber) means it is out and waiting for payment. Overdue (red) means it is late. Quote (blue) is a price offer, not yet an invoice." },
      { label: 'MRO', tip: "Maintenance, Repair and Overhaul. The services your team performs on client aircraft." },
    ],
  },

  amplification: {
    title: 'Amplification Factor',
    route: '/amplification',
    emoji: '📈',
    whatItIs:
      "This answers a what-if question: if I fly my aircraft harder, how much faster does it wear out, and what does that do to my maintenance bill? The Amplification Factor (AF) is an early warning for your wallet. It is a calculator. Move the sliders and every number updates at once.",
    whatYouSee: [
      "Five sliders: Payload Ratio, Cycles / Day, Avg Sector, Load Factor and Env. Severity",
      "Three big cards: Amplification, Cost Multiplier and Interval Adjust",
      "A Fatigue Index dial out of 100 and an AF Drivers list showing what is causing the result",
      "A 10-year cost chart with a dashed baseline line and your projected line",
      "An Engineering Recommendation sentence",
    ],
    howDerived:
      "Nothing on this page is read from your fleet. It is worked out from the five slider values with a fixed formula, so you can test any scenario without touching real records. An AF of 1.00 means normal wear. 1.50 means 50% faster. At the moment the Cycles / Day slider does not change the result, and the Structural AF Modifier from the Structural page is not fed into this page yet.",
    infotips: [
      { label: 'Payload Ratio', tip: "How heavily the aircraft is loaded compared with a normal load. 1.0 is normal. This has the biggest effect, because a small increase in load makes a bigger increase in wear." },
      { label: 'Cycles / Day', tip: "Take-offs and landings per day. It is shown for planning, but it does not change the result yet. Sector length is what drives the cycle effect." },
      { label: 'Avg Sector', tip: "The average flight length in hours. Shorter flights mean more take-offs and landings for every hour flown, so the result goes up. It is compared with a 1.5 hour baseline flight." },
      { label: 'Load Factor', tip: "How full the aircraft is on a typical flight. 1.00 is completely full. Fuller flights add slightly more wear." },
      { label: 'Env. Severity', tip: "How tough the climate is, from 1 (mild, hangar-based) to 5 (coastal salt air, heat and dust, which cause corrosion)." },
      { label: 'Amplification', tip: "How many times faster than normal your operation is wearing the structure. Green is Optimal (under 1.15), cyan is Elevated (1.15 to 1.4), amber is High (1.4 to 1.8) and red is Severe (1.8 or more)." },
      { label: 'Cost Multiplier', tip: "How much more your maintenance will cost over the aircraft's life compared with a normal operation. 1.30× means 30% more. It is 1 plus (AF minus 1) times 0.85." },
      { label: 'Interval Adjust', tip: "How much sooner to inspect. 20% means shorten the gap between inspections by 20%. It is (AF minus 1) times 55, in percent." },
      { label: 'Fatigue Index', tip: "The same result as a score out of 100 on a dial: AF times 38, capped at 100. It is a different score from the Structural Fatigue Index on the Structural page." },
      { label: 'AF Drivers', tip: "Which of your inputs is causing the extra wear: Payload, Cycle density, Load factor and Environment. The longest bar is the biggest cause and the percentages add up to 100%." },
      { label: '10-year projection chart', tip: "The dashed grey line is a normal operation. The coloured line is your projection. The gap is the extra cost. Both start at 100 units a year and grow with time, and your line grows faster the higher your AF is. Units are a relative scale, not money." },
    ],
  },

  structural: {
    title: 'Structural (DTE / DTI)',
    route: '/structural',
    emoji: '🏗️',
    whatItIs:
      "This is Promise Benebo's Structural Fatigue Index (SFI) engine. It measures how tired an aircraft's structure is. Metal wears out from repeated stress, and every repair on a main structural part makes the aircraft a little more fragile. This page adds it all up into one score from 0 to 100. DTE is Damage Tolerance Evaluation and DTI is Damage Tolerance Inspection.",
    whatYouSee: [
      "An aircraft picker, an Operating Environment drop-down (coastal, desert, high humidity or mixed) and a hard landings total",
      "A Flight Profile bar showing short, long and ultra long haul, worked out from the hours pilots log",
      "A Structural AF Modifier card and a WFD Risk card",
      "A large SFI score with a colour band, plus counts of Primary, Secondary and Tertiary repairs",
      "A warning banner when the number of primary repairs gets high",
      "Five tabs: Overview, Repairs, Corrosion, Inspection Intervals and Fatigue Drivers",
      "A One aircraft / Whole fleet switch. The fleet view lists every aircraft with its own score",
      "A Log Repair button and a Record Corrosion button",
    ],
    howDerived:
      "The score adds five parts: flight cycles (up to 25 points, measured against 20,000 cycles), pressurisation cycles (up to 10), environment (3 points for each step above 1, plus 0.8 for each corrosion repair), hard landings (1.5 each, up to 10) and the repairs themselves. Each repair counts by its load path (Primary 3, Secondary 1.5, Tertiary 0.5) times its DTI category (A 2.5, B 1.5, C 1.0). If the aircraft has 6 or more Primary repairs, the total is multiplied up. Repairs, corrosion, environment and hard landings are saved for each aircraft separately. Only the first aircraft starts with the six example repairs. The Corrosion tab is a record and does not change the score. Corrosion counts when a repair is logged with the corrosion box ticked.",
    infotips: [
      { label: 'SFI score (0 to 100)', tip: "Safe is under 25. Elevated is 25 to 49. High is 50 to 74. Critical is 75 and above. Higher is worse." },
      { label: 'WFD Risk', tip: "Widespread Fatigue Damage is when many tiny cracks appear in one area and join up. AirSENS counts repairs on primary load paths: 4 or more is Emerging, 9 or more is Elevated and 12 or more is Critical. The banner message also changes at 6 and at 200." },
      { label: 'Load path: Primary', tip: "The main structure that carries the weight and forces of the aircraft. A repair here counts 3 in the score, twice a secondary repair." },
      { label: 'Load path: Secondary', tip: "Supporting structure. A repair here counts 1.5." },
      { label: 'Load path: Tertiary', tip: "Minor structure such as fairings. A repair here counts 0.5." },
      { label: 'DTI Category A, B and C', tip: "How critical a repair is for the damage tolerance programme. A is Critical and counts 2.5. B is Significant and counts 1.5. C is Standard and counts 1.0." },
      { label: 'Operating environment', tip: "You pick it for each aircraft. Each environment has a 1 to 5 score under Assumptions (high humidity and cold start at 5, as Promise advised). Each step above 1 adds 3 points." },
      { label: 'Hard landings', tip: "Tick the hard landing box when logging a flight. Each one adds 1.5 points, up to 10. You can also type a number for ones before AirSENS." },
      { label: 'Flight profile', tip: "Per landing: up to 3 hours is short haul, over 3 up to 6 is long haul, over 6 is ultra long haul. It is shown for information and does not change the score." },
      { label: 'Corrosion tab', tip: "Where corrosion was found, on which part, on main or supporting structure, and how serious. Mark findings as treated when done." },
      { label: 'Structural AF Modifier', tip: "A multiplier made from the score: 1 plus (score divided by 100). It is meant to feed into the Amplification Factor page, but that page does not use it yet." },
      { label: 'Inspection Intervals tab', tip: "How often each repair should be inspected again. The starting gap is 12,000 flight hours and 8,000 cycles, shortened by the repair's load path, its DTI category and the SFI score, never by more than 70%. Short intervals show in red." },
      { label: 'Fatigue Drivers tab', tip: "The five parts of the score from biggest to smallest, each with its points and its share of the total." },
      { label: 'Log Repair form', tip: "Fill in the location (required), the ATA zone, the repair type, the load path, the DTI category, and whether corrosion or a hard landing was involved. When you save, the score updates at once." },
    ],
  },

  ageing: {
    title: 'Ageing Aircraft',
    route: '/ageing',
    emoji: '📋',
    whatItIs:
      "The older an aircraft gets, the more the rules ask of you. This page shows how old your aircraft are and which structural safety programmes apply to them.",
    whatYouSee: [
      "Four number cards: Oldest Airframe, Avg Fleet Age, Over 15 yrs and Active Programmes",
      "A list of six programmes: SSID, ASIP, CPCP, FAR 26 / EASA Part-26, WFD Assessment and RAP, each with its regulation reference, a status and how many of your aircraft it applies to",
      "A Fleet by Age bar chart of your eight oldest aircraft",
      "A Programme Requirements by Age list (8, 10, 12, 15 and 20 years)",
      "A Schedule Inspections list and a Schedule Inspection button that saves a planned inspection and opens a work order for it",
    ],
    howDerived:
      "An aircraft's age is this year minus its year of manufacture. The aircraft count for each programme is worked out from that age: SSID for aircraft over 12 years, ASIP and RAP over 10, CPCP over 8, WFD over 15, and FAR 26 / EASA Part-26 for every aircraft. The status is worked out too: WFD turns red as Attention Required when any aircraft is over 15, FAR 26 is shown as Mandatory and the rest as Active. The programme descriptions and age thresholds are written into the app as a guide, not pulled from the regulations live. Schedule Inspection saves an inspection for one aircraft and opens a Backlog work order to track it. In the Scheduled Inspections list the status follows that work order: Completed once it is Closed, Overdue when the due date has passed.",
    infotips: [
      { label: 'SSID', tip: "Supplemental Structural Inspection Document. Inspections to find fatigue damage in ageing structure before it becomes critical." },
      { label: 'ASIP', tip: "Aircraft Structural Integrity Programme. The overall programme for managing the structural health of each airframe across its life." },
      { label: 'CPCP', tip: "Corrosion Prevention and Control Programme. Finding and preventing corrosion in primary structure. Especially important in tropical and coastal operations like the Caribbean." },
      { label: 'FAR 26 / EASA Part-26', tip: "The rules that require operators to build ageing-aircraft programmes, including CPCP, WFD and damage tolerance inspections, into their maintenance programme." },
      { label: 'WFD Assessment', tip: "A check for many small cracks at several places at once. Repairs on primary structure raise the risk, which is what the Structural page measures." },
      { label: 'RAP', tip: "Repair Assessment Programme. Checking that significant structural repairs are still safe for fatigue and damage tolerance." },
      { label: 'Fleet by Age', tip: "The eight oldest aircraft. The bar is cyan, amber over 12 years and red over 18 years. A red WFD review tag shows over 15 years. An amber SSID required tag shows from 13 to 15 years." },
      { label: 'Programme Requirements by Age', tip: "8+ years CPCP, 10+ ASIP and RAP, 12+ SSID, 15+ WFD assessment, 20+ enhanced audit. The count on the right is how many of your aircraft have reached that age." },
    ],
  },

  adminPanel: {
    title: 'Admin Panel',
    route: '/admin',
    emoji: '⚙️',
    whatItIs:
      "The management console for your organisation's team. Admins use it to create engineer logins, choose which pages each person can use, and see a record of what has been done in the app. Only Org Admins and Super Admins see it.",
    whatYouSee: [
      "A counter such as 5/10 users and 1/2 admins, and an Add Engineer button that is greyed out when you reach your user limit",
      "Four number cards: Total Users, Engineers, Viewers and Audit Events",
      "Three tabs: Users & Access, Audit Log and Organization",
      "A Users table with Name, Title, Email, Role, Licence, Licence Expiry, Medical Expiry and Status. Click a row to edit that person",
    ],
    howDerived:
      "The user and admin limits are set for your organisation by the AirSENS team in the Control Tower. The Add Engineer button stops working when you reach the user limit. The audit log lists recorded actions: logging a flight, raising or closing a defect, creating a work order, creating, changing or removing users and organisations, and resetting the demo data. Moving a work order or signing in is not recorded.",
    infotips: [
      { label: 'User and admin counter', tip: "Shows how many seats you have used against your limit, for example 3/5 users. Contact the AirSENS team to raise a limit." },
      { label: 'Role', tip: "Super Admin and Org Admin can do everything, including this page. Engineer can work in the pages you give them. Viewer is for looking only." },
      { label: 'Licence and Medical Expiry', tip: "The licence date turns amber in the last 30 days and red with EXPIRED after. The medical date turns amber in the last 14 days. An engineer cannot legally sign off work on an expired licence." },
      { label: 'Permission grid', tip: "In the user form, each page has four boxes. View makes the page show in the left menu. Read is for reading rights. Write lets the person add records, such as logging a flight, raising a defect or creating a work order, where that page allows it. Edit lets them change records, such as rectifying a defect. Ticking Write or Edit also ticks Read and View." },
      { label: 'Audit log', tip: "A diary of recorded actions with the time, the person and a short detail. It is not locked, and Reset demo data clears the data." },
      { label: 'Organization tab', tip: "Shows your organisation name, registration prefix, approval reference and number of users. They are for reading only here." },
      { label: 'Reset demo data', tip: "Puts the whole app back to its first set-up and brings back the sample fleet. You get a confirmation question first, and it cannot be undone." },
    ],
  },

  controlTower: {
    title: 'Control Tower',
    route: '/control-tower',
    emoji: '🗼',
    whatItIs:
      "The platform owner's console. Where the Admin Panel manages one company, the Control Tower manages all the companies that use AirSENS: adding them, setting their limits and watching how they are used. Its menu item is shown only to a Super Admin login.",
    whatYouSee: [
      "Organisations tab: a card for each company with its plan, status, country and contact, and its users and admins against their limits. Click a card to open it",
      "All Users tab: every login across every company in one table",
      "Analytics tab: companies by plan, users by role and a capacity table",
      "Audit Trail tab: the history of recorded actions",
      "An Add Organisation button and a Reset Demo Data button",
    ],
    howDerived:
      "Everything is read from the organisation, user and audit records in the app. At the moment there is one sample company. Plan is a label only: it does not switch features on or off. Suspending a company changes its status and is recorded, but it does not yet stop that company's people from signing in. The aircraft limit is recorded but not enforced.",
    infotips: [
      { label: 'Plan and status', tip: "Plan is Starter, Professional or Enterprise. Status is Active (green), Pending (amber, set up but not started) or Suspended (red). New companies start as Pending." },
      { label: 'Quota bars', tip: "Show how full a limit is for admins and users. They turn red with Limit reached when the allowance is used up. When a company reaches its user limit, its Add Engineer button turns off." },
      { label: 'Edit Quotas', tip: "Opens the form to change a company's details, plan and limits for admins, users and aircraft. Changes save straight away." },
      { label: 'Suspend / Activate', tip: "Switches the company between Active and Suspended and records the date. It does not block sign-ins yet." },
      { label: 'Send Invite', tip: "Opens your email program with a welcome message written for that company, with the app address in it. Their admin sends the logins separately. AirSENS saves the date, but you press Send in your email program." },
      { label: 'Remove', tip: "Deletes a company, after a confirmation. The first, built-in company cannot be removed. It cannot be undone." },
      { label: 'Analytics tab', tip: "Bars show how your companies are split between plans and how your users are split between roles, plus a table of each company's users, admins and aircraft limit against what it has used." },
      { label: 'Audit Trail tab', tip: "The same record of actions shown on the Admin Panel, with the time, the person and a short detail." },
    ],
  },

  sensAI: {
    title: 'SENS Assistant',
    route: 'Floating button, bottom right of every screen',
    emoji: '🤖',
    whatItIs:
      "SENS is the helper at the bottom right of every page. Ask it a question in plain words, such as how do I log a flight, and it answers. Click the cyan button to open it.",
    whatYouSee: [
      "A chat box with four suggestion buttons at the start",
      "Answers that use your live fleet data for questions about AOG aircraft, fleet size, open defects, open work orders and aircraft that are due soon",
      "An Email support button when SENS does not know the answer",
    ],
    howDerived:
      "SENS looks for key words in your question and gives a prepared answer. For fleet questions it counts your live aircraft, defects and work orders. It is not a full AI chat, which is why it passes anything else to the support team.",
    infotips: [
      { label: 'What to ask SENS', tip: "Try: How many aircraft are AOG? / How many open defects? / How many open work orders? / Which aircraft are due soon? / How do I log a flight? / What are the MEL categories? / Explain the Amplification Factor / How do I add an engineer?" },
      { label: 'Email support button', tip: "If SENS cannot answer, this opens an email to karib.aerospace@outlook.com with your question and name filled in." },
    ],
  },
};

// ─── Role definitions ─────────────────────────────────────────────────────────

const ROLES: RoleTab[] = [
  {
    id: 'pilot',
    label: 'Pilot',
    emoji: '🧑‍✈️',
    who: 'AirSENS has four kinds of login: Super Admin, Org Admin, Engineer and Viewer. A pilot is not a separate kind, so an admin gives a pilot an Engineer or Viewer login and ticks only the pages the pilot should use. These are the pages that matter most to a pilot: check the aircraft status, report faults and look at the MEL.',
    screenIds: ['commandDeck', 'aircraft', 'raiseDefect', 'mel', 'sensAI'],
  },
  {
    id: 'engineer',
    label: 'Engineer',
    emoji: '🔧',
    who: 'Engineers are the backbone of AirSENS. You log flights, raise and close defects, manage work orders, track components and keep the maintenance records up to date. What you can open and change depends on the permissions your admin gave you.',
    screenIds: ['commandDeck', 'aircraft', 'logFlight', 'raiseDefect', 'components', 'workOrders', 'mel', 'logbook', 'inventory', 'toolsManuals', 'sensAI'],
  },
  {
    id: 'camo',
    label: 'CAMO Manager',
    emoji: '📋',
    who: 'CAMO Managers oversee the whole airworthiness picture. You use AirSENS to plan maintenance, analyse reliability, track compliance and watch the structural health of the fleet. A CAMO Manager usually has an Org Admin or Engineer login with access to these pages.',
    screenIds: ['commandDeck', 'aircraft', 'fleetPlanning', 'amp', 'adsb', 'mel', 'reliability', 'configuration', 'workOrders', 'amplification', 'structural', 'ageing', 'sensAI'],
  },
  {
    id: 'admin',
    label: 'Org Admin',
    emoji: '⚙️',
    who: 'Org Admins manage the people and permissions in your organisation. You create engineer logins, control who can see and do what, and review the audit trail. Org Admins can open every page, including the Admin Panel. The Control Tower does not show in their menu.',
    screenIds: ['commandDeck', 'aircraft', 'logFlight', 'raiseDefect', 'components', 'fleetPlanning', 'logbook', 'amp', 'adsb', 'mel', 'reliability', 'configuration', 'workOrders', 'inventory', 'toolsManuals', 'sales', 'amplification', 'structural', 'ageing', 'adminPanel', 'sensAI'],
  },
  {
    id: 'platform',
    label: 'Platform Owner',
    emoji: '🗼',
    who: 'The Super Admin login. It can open every page, including the Control Tower, the master console for managing all the companies on the platform.',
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
          Every page also has small ℹ️ icons you can click for a quick explanation of
          that card, chart, table column or field. Written by Rilwan Olowu.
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
