import type { InfoEntry } from './types';

const SAMPLE = 'For now this page runs on a sample list built into the app. It will show your real records once the live data feed is connected.';

/** AD/SB, MEL, Inventory, Logbook, AMP, Tools & Manuals, Sales pages. */
export const tablesInfo: Record<string, InfoEntry> = {
  /* ================= AD / SB ================= */
  'adsb.page': {
    title: 'AD / SB Tracking',
    what: 'AD means Airworthiness Directive. It is a legal order from an aviation authority that says something must be inspected or fixed. SB means Service Bulletin. It is advice from the manufacturer. This page tracks every notice and how far your fleet has got with each one.',
    see: 'A table with one row per notice. The buttons at the top filter the list to ADs only or SBs only. The CSV and PDF buttons export what you are looking at. Add Directive adds a new notice. Click any row to see its details and update its status and compliance.',
    how: 'Each row comes from the AD / SB list inside AirSENS. It starts with sample notices. Anything you add or update is kept in this browser.',
    note: 'The starting list is sample data. The compliance figure is typed in by you. It is not worked out from the aircraft.',
  },
  'adsb.filters': {
    title: 'All / AD / SB filter',
    what: 'Narrows the list to one kind of notice.',
    see: 'All shows everything. AD shows only Airworthiness Directives. SB shows only Service Bulletins.',
    how: 'AirSENS hides the rows that do not match. The CSV and PDF exports follow the filter you choose.',
  },
  'adsb.col.ref': {
    title: 'Reference',
    what: 'The official number of the notice, with a small tag in front showing whether it is an AD (red) or an SB (blue).',
    see: 'A code such as AD-2026-05-12.',
    how: 'Taken from the notice record.',
  },
  'adsb.col.subject': {
    title: 'Subject',
    what: 'What the notice is about, in a few words.',
    see: 'For example a wing inspection or a fuel tank change.',
    how: 'Taken from the notice record.',
  },
  'adsb.col.authority': {
    title: 'Authority',
    what: 'Who issued the notice. EASA is the European regulator, FAA is the American regulator, and OEM is the aircraft or engine manufacturer.',
    see: 'A small tag.',
    how: 'Taken from the notice record.',
  },
  'adsb.col.class': {
    title: 'Class',
    what: 'How serious the notice is. Mandatory means it must be done by law. Recommended and Optional are advice.',
    see: 'Mandatory shows in red. In the sample data every AD is Mandatory.',
    how: 'Taken from the notice record.',
  },
  'adsb.col.issued': {
    title: 'Issued',
    what: 'The date the notice was published.',
    see: 'A date.',
    how: 'Taken from the notice record.',
  },
  'adsb.col.rev': {
    title: 'Rev',
    what: 'The revision, meaning which version of the notice this is. Notices are sometimes updated, and the letter goes up each time (A, B, C).',
    see: 'A dash means the original version.',
    how: 'Taken from the notice record.',
  },
  'adsb.col.compliance': {
    title: 'Compliance',
    what: 'How much of the work for this notice is done across your fleet.',
    see: 'A bar and a percentage. 100% is green and means finished. Above 60% is amber. 60% or below is red.',
    how: 'The percentage is stored on the notice record.',
  },
  'adsb.col.status': {
    title: 'Status',
    what: 'Where the notice stands.',
    see: 'Complied (green) means all done. In-work (amber) means work has started. Open (red) means nothing has been done yet. N/A means it does not apply to your fleet.',
    how: 'Taken from the notice record. The Command Deck counts every notice that is not Complied or N/A as open.',
  },

  /* ================= MEL ================= */
  'mel.page': {
    title: 'Minimum Equipment List (MEL)',
    what: 'The MEL is the approved list of things that are allowed to be broken while an aircraft still flies, and for how long. This page shows every open defect that has been given an MEL category, so dispatch can see what is deferred and when it must be fixed.',
    see: 'Four counters (Categories A to D) and a table of the active items. The CSV and PDF buttons export the list.',
    how: 'This page has no list of its own. It is built from the defects raised on the aircraft: any defect that is not closed and has an MEL category appears here. Raise a defect from an aircraft\'s panel and it shows up here straight away.',
  },
  'mel.kpi.A': {
    title: 'Category A',
    what: 'The most serious group. It is for safety-critical faults.',
    see: 'The number of active Category A defects. Zero is what you want. Each one grounds its aircraft (AOG) until it is fixed.',
    how: 'Counted from the active items below that carry Category A.',
  },
  'mel.kpi.B': {
    title: 'Category B',
    what: 'Faults that must be fixed within 3 days.',
    see: 'The number of active Category B defects.',
    how: 'Counted from the active items below that carry Category B. A defect gets Category B when it was raised as Critical but not marked safety-critical.',
  },
  'mel.kpi.C': {
    title: 'Category C',
    what: 'Faults that must be fixed within 10 days.',
    see: 'The number of active Category C defects.',
    how: 'Counted from the active items below that carry Category C. A defect gets Category C when it was raised as Major.',
  },
  'mel.kpi.D': {
    title: 'Category D',
    what: 'Faults that can wait up to 120 days.',
    see: 'The number of active Category D defects.',
    how: 'Counted from the active items below that carry Category D. A defect gets Category D when it was raised as Minor.',
  },
  'mel.active': {
    title: 'Active MEL Items',
    what: 'The list of faults being carried on aircraft right now, each with its deadline.',
    see: 'One row per defect. The badge on the right of the title is how many are listed. If you see "No active MEL items" there is nothing outstanding.',
    how: 'Every defect that is not closed and has an MEL category. The Rectify button (shown only if your login is allowed to edit MEL) closes the defect and takes it off this list.',
  },
  'mel.col.ref': {
    title: 'Ref',
    what: 'The MEL reference number of the item.',
    see: 'A code like MEL-21-45, or a dash if none was given.',
    how: 'Made up automatically when a defect is raised, from its ATA chapter and a random number.',
  },
  'mel.col.ata': {
    title: 'ATA',
    what: 'The ATA chapter, the standard number for the aircraft system that has the fault. For example 21 is Air Conditioning and 32 is Landing Gear.',
    see: 'A two-digit number.',
    how: 'The chapter chosen when the defect was raised.',
  },
  'mel.col.desc': {
    title: 'Description',
    what: 'What is wrong, in the words of the person who raised the defect.',
    see: 'A short sentence.',
    how: 'Typed in on the Raise Defect form.',
  },
  'mel.col.cat': {
    title: 'Cat (Category)',
    what: 'The MEL category, which sets the deadline: A immediate, B 3 days, C 10 days, D 120 days.',
    see: 'A coloured letter. A and B are red, C is amber and D is blue.',
    how: 'Worked out when the defect was raised, from its severity and the safety-critical box.',
  },
  'mel.col.aircraft': {
    title: 'Aircraft',
    what: 'The registration of the aircraft that has the fault.',
    see: 'A tail number.',
    how: 'The aircraft the defect was raised against.',
  },
  'mel.col.by': {
    title: 'Reported By',
    what: 'The person who raised the defect.',
    see: 'A name.',
    how: 'Set automatically to the person who was logged in when the defect was raised.',
  },
  'mel.col.due': {
    title: 'Rectify By',
    what: 'The last day by which the fault must be fixed.',
    see: 'A date. It turns red when the date has passed. Category A always says Immediate.',
    how: 'The day the defect was raised plus the allowed days for its category (3, 10 or 120).',
  },

  /* ================= Inventory ================= */
  'inv.page': {
    title: 'Inventory Management',
    what: 'Your parts store on one screen: what you have, where it sits, what it costs and whether you are running low.',
    see: 'A table of parts. The CSV and PDF buttons export it. A red banner at the top appears when some parts are below their minimum.',
    how: 'Each row comes from the parts list saved in AirSENS. Add Part puts a new line into that list at once, and the Command Deck Low Stock number, the search box and the bell all use the same list.',
    note: 'The list starts with a sample set of parts. Anything you add is saved in this browser.',
  },
  'inv.alert': {
    title: 'Below minimum stock',
    what: 'A warning that some parts have fewer on the shelf than you said you need.',
    see: 'The number of part lines that need re-ordering. Those rows show a red quantity and a Reorder tag.',
    how: 'AirSENS compares Qty with Min for every part and counts the ones where Qty is lower.',
  },
  'inv.col.pn': {
    title: 'Part No.',
    what: 'The manufacturer\'s code for the part. It is how you order or identify it.',
    see: 'A code.',
    how: 'Taken from the part record.',
  },
  'inv.col.desc': {
    title: 'Description',
    what: 'The plain name of the part.',
    see: 'For example Brake pad set.',
    how: 'Taken from the part record.',
  },
  'inv.col.cat': {
    title: 'Category',
    what: 'The kind of stock it is: Consumable (used up), Rotable (repaired and reused), Tooling or Chemical.',
    see: 'A small tag.',
    how: 'Taken from the part record.',
  },
  'inv.col.loc': {
    title: 'Location',
    what: 'Where in the store to find it, written as aisle, shelf and slot.',
    see: 'A code such as B-3-22.',
    how: 'Taken from the part record.',
  },
  'inv.col.qty': {
    title: 'Qty',
    what: 'How many you have on the shelf right now.',
    see: 'A number. It turns red when it is below the minimum.',
    how: 'Taken from the part record.',
  },
  'inv.col.min': {
    title: 'Min',
    what: 'The least you want to keep in stock. Go below it and it is time to re-order.',
    see: 'A number.',
    how: 'Taken from the part record.',
  },
  'inv.col.cost': {
    title: 'Unit Cost',
    what: 'What one piece costs, in US dollars.',
    see: 'A dollar amount.',
    how: 'Taken from the part record.',
  },
  'inv.col.shelf': {
    title: 'Shelf Life',
    what: 'The date after which the part should no longer be used, for items that expire such as sealants and chemicals.',
    see: 'A date. It turns amber when the date is within 30 days, or has already passed. A dash means it never expires.',
    how: 'Taken from the part record and compared with today\'s date.',
  },
  'inv.col.status': {
    title: 'Status',
    what: 'A quick stock check.',
    see: 'Reorder (red) means Qty is below Min. In Stock (green) means you have enough.',
    how: 'Worked out by comparing Qty with Min.',
  },

  /* ================= Logbook ================= */
  'logbook.page': {
    title: 'Logbook & Production',
    what: 'The record of every flight your aircraft have flown. It is the history that feeds the reliability, fatigue and Amplification pages.',
    see: 'A chart of flying hours per day, then a table of flights. The CSV and PDF buttons export every flight.',
    how: 'You do not type flights in here. Log a flight from an aircraft\'s panel (Log Flight / Hours) and it appears here immediately.',
  },
  'logbook.chart': {
    title: 'Flight Hours trend, 30 days',
    what: 'How many hours the whole fleet flew each day.',
    see: 'A line chart with the date along the bottom and block hours up the side. Higher means busier. Hover to see the exact figure.',
    how: 'AirSENS adds up the block hours of every flight for each date and plots the latest 30 dates that have flights.',
  },
  'logbook.recent': {
    title: 'Recent Flights',
    what: 'A list of individual flights.',
    see: 'Up to 40 flights, one per row. A flight you log yourself goes to the top.',
    how: 'The first 40 entries on the flight list. The CSV and PDF exports include every flight, not only these 40.',
  },
  'logbook.col.date': {
    title: 'Date',
    what: 'The day of the flight.',
    see: 'Written as year-month-day.',
    how: 'The date entered when the flight was logged.',
  },
  'logbook.col.aircraft': {
    title: 'Aircraft',
    what: 'The registration of the aircraft that flew.',
    see: 'A tail number.',
    how: 'The aircraft the flight was logged against.',
  },
  'logbook.col.route': {
    title: 'Route',
    what: 'Where the flight went, from the airport it took off from to the airport it landed at.',
    see: 'Two airport codes with an arrow between them.',
    how: 'The From and To chosen when the flight was logged.',
  },
  'logbook.col.block': {
    title: 'Block Hrs',
    what: 'The length of the flight from leaving the gate to parking at the other end.',
    see: 'A number of hours.',
    how: 'The block hours typed in when the flight was logged.',
  },
  'logbook.col.cycles': {
    title: 'Cycles',
    what: 'The take-off and landing pairs on the flight.',
    see: 'A whole number, usually 1 to 4.',
    how: 'Typed in when the flight was logged.',
  },
  'logbook.col.payload': {
    title: 'Payload',
    what: 'The weight of passengers and cargo carried, in kilograms.',
    see: 'A weight in kg.',
    how: 'Typed in when the flight was logged.',
  },
  'logbook.col.load': {
    title: 'Load Factor',
    what: 'How full the aircraft was. 100% is completely full.',
    see: 'A bar and a percentage.',
    how: 'Typed in as a percentage when the flight was logged.',
  },

  /* ================= AMP ================= */
  'amp.page': {
    title: 'Aircraft Maintenance Program (AMP)',
    what: 'The AMP is the plan of routine maintenance for your aircraft. It is built from the manufacturer\'s Maintenance Planning Document, called the MPD, which lists every task and how often it must be done.',
    see: 'A table of tasks with how often each one is due and how much of your fleet is up to date. Assign Task turns a task into a work order. Click a current task to start that. Compare Rev shows what each revision holds.',
    how: 'Each row comes from the task list inside AirSENS.',
    note: SAMPLE,
  },
  'amp.tasks': {
    title: 'MPD Tasks',
    what: 'The list of maintenance tasks from the manufacturer\'s planning document.',
    see: 'The blue tag on the right shows which revision of the document is the active one.',
    how: 'The six tasks shown are examples. The live list will come from your own approved programme.',
  },
  'amp.col.ref': {
    title: 'Task Ref',
    what: 'The manufacturer\'s number for the task. The first two digits are the ATA chapter, the aircraft system it belongs to.',
    see: 'A code such as 32-10-01.',
    how: 'Taken from the task record.',
  },
  'amp.col.desc': {
    title: 'Description',
    what: 'What the task is.',
    see: 'A short phrase, for example Flap track lubrication.',
    how: 'Taken from the task record.',
  },
  'amp.col.interval': {
    title: 'Interval',
    what: 'How often the task has to be done again.',
    see: 'FH means flight hours, FC means flight cycles (take-offs and landings), and MO means months. So 600 FH means every 600 hours flown.',
    how: 'Taken from the task record.',
  },
  'amp.col.rev': {
    title: 'Revision',
    what: 'Which version of the planning document the task comes from.',
    see: 'For example MPD Rev 18. The newest revision is the one in force.',
    how: 'Taken from the task record.',
  },
  'amp.col.compliance': {
    title: 'Fleet Compliance',
    what: 'How much of your fleet is up to date on this task.',
    see: 'A bar and a percentage. Above 90% is green, above 75% is amber, and anything lower is red.',
    how: 'Stored on the task record.',
  },
  'amp.col.status': {
    title: 'Status',
    what: 'Whether the task is still in force.',
    see: 'Current means it applies today. Superseded means a newer revision replaced it.',
    how: 'Taken from the task record.',
  },

  /* ================= Tools & Manuals ================= */
  'tools.page': {
    title: 'Tools & Manuals',
    what: 'A register of the tools, ground equipment and manuals you use for maintenance. Tools must be checked against a standard (calibrated) on a schedule, or the work they do cannot be trusted.',
    see: 'A table with one row per item. Click any row to open its full details on the right. Add Resource adds a new tool, equipment item or manual.',
    how: 'Each row comes from the resource list saved in AirSENS. The status is worked out from the calibration date, so it changes by itself as the date gets closer.',
    note: 'The list starts with a sample set. Anything you add is saved in this browser.',
  },
  'tools.col.id': {
    title: 'ID',
    what: 'Your own reference number for the item. TL is a tool or equipment, MN is a manual.',
    see: 'A code such as TL-001.',
    how: 'Taken from the resource record.',
  },
  'tools.col.name': {
    title: 'Name',
    what: 'What the item is called.',
    see: 'For example Torque wrench 3/4".',
    how: 'Taken from the resource record.',
  },
  'tools.col.type': {
    title: 'Type',
    what: 'The kind of resource. Tool is a hand or test tool. GSE is Ground Support Equipment, the bigger gear such as jacks and test rigs. Manual is a technical document.',
    see: 'A small tag.',
    how: 'Taken from the resource record.',
  },
  'tools.col.cal': {
    title: 'Calibration Due',
    what: 'The date the tool next has to be checked and certified. Manuals have a dash because they are not calibrated.',
    see: 'A date.',
    how: 'Taken from the resource record.',
  },
  'tools.col.status': {
    title: 'Status',
    what: 'Whether the item is safe to use.',
    see: 'Serviceable (green) means fine to use. Cal Due (amber) means a calibration is coming up. Out of Cal (red) means it is overdue and must not be used.',
    how: 'Worked out from the calibration date. More than 30 days away is Serviceable. 30 days or fewer is Cal Due. A date in the past is Out of Cal. Manuals are always Serviceable.',
  },

  /* ================= Sales ================= */
  'sales.page': {
    title: 'Sales & Invoice',
    what: 'Your money page for the MRO side of the business: quotations you have sent, invoices, and what clients still owe.',
    see: 'Three number cards and a table of documents. Click any row to open the full document on the right. New Quotation creates a new quote.',
    how: 'Each row comes from the documents saved in AirSENS. The number cards add up the documents by status, one currency at a time. A quote can be accepted into an invoice, and an invoice can be marked paid or overdue, from its side panel.',
    note: 'The list starts with a sample set. Anything you add is saved in this browser.',
  },
  'sales.kpi.paid': {
    title: 'Revenue (Paid)',
    what: 'The money already received.',
    see: 'A total in thousands. The big figure is in dollars. If any paid documents are in another currency, their total is shown separately on the small line under it, for example + €12.9k.',
    how: 'AirSENS adds up the amount of every document marked Paid, one currency at a time.',
  },
  'sales.kpi.outstanding': {
    title: 'Outstanding',
    what: 'The money you are still waiting to be paid.',
    see: 'A total in thousands. The big figure is in dollars. Any other currency is shown separately on the small line under it.',
    how: 'AirSENS adds up the amount of every document marked Sent or Overdue, one currency at a time.',
    note: 'Euros are never converted or mixed into the dollar figure, because AirSENS does not hold an exchange rate.',
  },
  'sales.kpi.quotes': {
    title: 'Open Quotes',
    what: 'Quotations you have sent that have not turned into work yet.',
    see: 'A count.',
    how: 'AirSENS counts the documents marked Quote.',
  },
  'sales.col.doc': {
    title: 'Document',
    what: 'The document number. INV is an invoice and QUO is a quotation.',
    see: 'A code such as INV-26-0412.',
    how: 'Taken from the document record.',
  },
  'sales.col.client': {
    title: 'Client',
    what: 'Who the document is for.',
    see: 'A company name.',
    how: 'Taken from the document record.',
  },
  'sales.col.date': {
    title: 'Date',
    what: 'The date on the document.',
    see: 'A date.',
    how: 'Taken from the document record.',
  },
  'sales.col.amount': {
    title: 'Amount',
    what: 'The total value of the document.',
    see: 'A number in the currency shown in the next column.',
    how: 'Taken from the document record.',
  },
  'sales.col.cur': {
    title: 'Currency',
    what: 'The currency the amount is in.',
    see: 'USD is US dollars. EUR is euros.',
    how: 'Taken from the document record.',
  },
  'sales.col.status': {
    title: 'Status',
    what: 'Where the document stands.',
    see: 'Paid (green) means the money is in. Sent (amber) means it is out and waiting for payment. Overdue (red) means it is late. Quote (blue) means it is a price offer, not yet an invoice.',
    how: 'Taken from the document record.',
  },
};
