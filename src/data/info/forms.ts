import type { InfoEntry } from './types';

/** The new side panels: Add Part, Add Resource, New Quotation, Schedule Inspection and the detail views. */
export const formsInfo: Record<string, InfoEntry> = {
  /* ---- Add Part ---- */
  'form.part': { title: 'Add Part', what: 'Puts a new part into your Inventory list.', see: 'A form. Fill in the part number, a description, how many you have and the minimum you want to keep.', how: 'When you press Add Part the new line appears at the top of the Inventory table at once. It is counted in Low Stock Items, the search box and the bell. It is saved in this browser.' },
  'form.part.pn': { title: 'Part number', what: 'The maker\'s reference for the part. It must be unique in your Inventory.', see: 'For example 12-34567.', how: 'AirSENS refuses a part number that is already in the list.' },
  'form.part.desc': { title: 'Description', what: 'What the part is called, in plain words.', see: 'For example Hydraulic filter element.' },
  'form.part.cat': { title: 'Category', what: 'The kind of part. Consumable is used up. Rotable is repaired and reused. Tooling is a tool kept as stock. Chemical is fluid, sealant and similar.' },
  'form.part.loc': { title: 'Location', what: 'Where on the shelf or in the store it lives, so people can find it.', see: 'For example B-3-21.' },
  'form.part.qty': { title: 'Quantity on hand', what: 'How many you have right now.' },
  'form.part.min': { title: 'Minimum quantity', what: 'The lowest number you are happy to hold. If the quantity falls below this, the part shows Reorder in red.' },
  'form.part.cost': { title: 'Unit cost', what: 'What one costs you, in US dollars. Stock value is quantity times unit cost.' },
  'form.part.shelf': { title: 'Shelf life ends', what: 'For parts that expire, such as sealants. The date turns amber in the table when it is less than 30 days away. Leave it empty if the part does not expire.' },

  /* ---- Add Resource ---- */
  'form.res': { title: 'Add Resource', what: 'Adds a tool, a piece of ground equipment or a manual to the Tools & Manuals register.', see: 'A form. Tools and equipment ask when they were last calibrated and how often they must be. Manuals ask for a revision instead.', how: 'AirSENS gives it the next free number (TL-005, MN-103 and so on) and works out its next calibration date for you.' },
  'form.res.type': { title: 'Type', what: 'Tool is a hand or test tool. GSE is Ground Support Equipment such as jacks and test rigs. Manual is a technical document.' },
  'form.res.name': { title: 'Name', what: 'What the item is called.' },
  'form.res.rev': { title: 'Revision', what: 'Which issue of the manual you hold, for example Rev 12.' },
  'form.res.serial': { title: 'Serial number', what: 'The number stamped on the item. It tells two identical tools apart.' },
  'form.res.loc': { title: 'Location', what: 'Where the item is kept.' },
  'form.res.last': { title: 'Last calibrated', what: 'The date the tool was last checked against a standard and certified.' },
  'form.res.interval': { title: 'Calibrate every (days)', what: 'How often the tool must be re-checked. 365 means once a year.', how: 'Next due date = last calibrated date + this many days.' },
  'form.res.notes': { title: 'Notes', what: 'Anything useful, such as the supplier or a restriction on use.' },
  'form.res.detail': { title: 'Resource details', what: 'Everything AirSENS holds about this item.', see: 'The status, how many days are left before calibration, and the full record. Record calibration done today restarts the clock.', how: 'The status is worked out from the next due date: more than 30 days away is Serviceable, 30 days or fewer is Cal Due, in the past is Out of Cal.' },

  /* ---- New Quotation + detail ---- */
  'form.quo': { title: 'New Quotation', what: 'A price offer to a client, before any work is agreed.', see: 'A form with the client, currency, dates and a list of lines. The total at the bottom is worked out for you.', how: 'The total is the sum of quantity times unit price for every line. The quote gets the next QUO number and starts with the status Quote.' },
  'form.quo.client': { title: 'Client', what: 'The company you are quoting. Start typing and AirSENS suggests clients you have already used.' },
  'form.quo.cur': { title: 'Currency', what: 'The currency of every price on this quote. Totals on the Sales page are kept one currency at a time.' },
  'form.quo.date': { title: 'Date', what: 'The date the quote is issued.' },
  'form.quo.valid': { title: 'Valid until', what: 'The last day the client can accept this price.' },
  'form.quo.notes': { title: 'Notes', what: 'Terms or remarks that go with the quote.' },
  'form.inv.detail': { title: 'Document details', what: 'The full quotation or invoice.', see: 'Its status, total, dates and every line. The buttons at the bottom move it along: Accepted turns a quote into an invoice with a new INV number and the status Sent. An invoice can be marked paid, or overdue if it is late.', how: 'The total is the sum of the lines. Changing the status here updates the Sales number cards at once.' },

  /* ---- Work order detail ---- */
  'wo.detail': { title: 'Work order details', what: 'The full job, opened from a card on the board.', see: 'Which aircraft it is for and that aircraft\'s status, the dates and how many days are left, task and hour progress, who has it, and the open defects on the same aircraft. The buttons move it to the next or previous stage.', how: 'Task done adds one to the finished tasks. Log hours adds time to the hours used. Closing a job marks all its tasks done, the same as dragging it to Closed.' },

  /* ---- Schedule Inspection ---- */
  'form.insp': { title: 'Schedule Inspection', what: 'Plans a structural or ageing inspection for one aircraft.', see: 'A form with the aircraft, the programme it belongs to, what is to be inspected and the due date.', how: 'Saving it does two things: it adds a line to Scheduled Inspections on this page, and it opens a work order in Backlog so the job is tracked on the board. When that work order is closed, the inspection shows Completed.' },
  'form.insp.aircraft': { title: 'Aircraft', what: 'The aircraft that is to be inspected.' },
  'form.insp.prog': { title: 'Programme', what: 'Which structural or ageing programme asks for this inspection. SSID, ASIP, CPCP, WFD and RAP are explained in the list of programmes on this page.' },
  'form.insp.title': { title: 'Inspection', what: 'What is to be looked at, in a short line.' },
  'form.insp.due': { title: 'Due date', what: 'The date the inspection must be done by. It also becomes the due date of the work order.' },
  'form.insp.assignee': { title: 'Assigned to', what: 'The engineer who will do it. Leave empty to assign it later on the work order.' },
  'form.insp.notes': { title: 'Notes', what: 'Extra detail for the person doing the job.' },
  'age.scheduled': { title: 'Scheduled Inspections', what: 'The inspections you have planned with Schedule Inspection.', see: 'One row per inspection with its aircraft, programme, due date, who has it and the work order number. Click a row to open the Work Orders board.', how: 'Status comes from the linked work order: Completed when it is Closed, In progress when it is being worked, Overdue when the due date has passed and it is not closed, otherwise Scheduled.' },

  /* ---- Install Component ---- */
  'form.comp': { title: 'Install Component', what: 'Records a part being fitted to an aircraft.', see: 'A form. Name the part, give its part and serial number, say where it sits and how its life is measured.', how: 'The part appears in the Components table for that aircraft straight away. From then on every flight you log adds its hours to the part. A part that was removed earlier goes back on with its old hours kept.' },
  'form.comp.aircraft': { title: 'Aircraft', what: 'The aircraft the part is being fitted to.' },
  'form.comp.name': { title: 'Component name', what: 'What the part is called, in plain words.', see: 'For example Hydraulic Pump.' },
  'form.comp.pn': { title: 'Part number', what: 'The manufacturer\'s code for this type of part. Many parts can share one part number.' },
  'form.comp.sn': { title: 'Serial number', what: 'The number that identifies this one physical part. AirSENS refuses a serial that is already fitted to an aircraft.' },
  'form.comp.pos': { title: 'Position', what: 'Where on the aircraft the part is fitted.', see: 'For example HYD-A, ENG-1 or LH wing.' },
  'form.comp.cat': { title: 'Category', what: 'Rotable parts are repaired and reused. Fixed parts stay with the aircraft. Consumable parts are used up.' },
  'form.comp.parent': { title: 'Fitted inside', what: 'If the part sits inside a bigger assembly, such as a pump inside an engine, pick that assembly here.', how: 'The part is then tucked under it in the Components tree.' },
  'form.comp.kind': { title: 'Life is measured by', what: 'Overhaul interval (TBO) means the part is overhauled every so many hours. Hard life limit means the part must be thrown away at a set number of hours.' },
  'form.comp.limit': { title: 'Limit in hours', what: 'The overhaul interval or the life limit, whichever you chose.' },
  'form.comp.used': { title: 'Hours already used', what: 'How many hours the part has already done. Use 0 for a new or freshly overhauled part.', how: 'The life bar is hours used divided by the limit. It turns amber above 65% and red above 85%. If it is already 85% or more, the status starts as Due Soon, and at 100% as Overdue.' },
  'form.comp.detail': { title: 'Component details', what: 'Everything recorded about one part.', see: 'Where it is fitted, how much life it has used and how much is left.', how: 'Hours left is the limit minus the hours used. Remove from aircraft takes the part off but keeps its record, so it can be fitted again.' },

  /* ---- Assign Task (Maintenance Program) ---- */
  'form.mpd': { title: 'Assign Task', what: 'Turns a task from the maintenance programme into a job on one aircraft.', see: 'A form. Pick the task and the aircraft, then a due date and who does it.', how: 'AirSENS opens a work order in Backlog titled [MPD] with the task reference. It appears on the Work Orders board. If the same task is already open on that aircraft, it refuses to add a second one.' },
  'form.mpd.task': { title: 'Programme task', what: 'Which MPD task to do. Only tasks from the current revision are listed. Superseded tasks are left out.' },
  'form.mpd.aircraft': { title: 'Aircraft', what: 'The aircraft the task will be done on.' },
  'form.mpd.due': { title: 'Due date', what: 'When the job must be finished.' },
  'form.mpd.hours': { title: 'Estimated hours', what: 'Your guess at the man-hours the job will take. Actual hours are logged on the work order later.' },
  'form.mpd.assignee': { title: 'Assigned to', what: 'The engineer responsible. Leave it empty and the work order shows Unassigned.' },

  /* ---- Compare Rev ---- */
  'form.mpdcmp': { title: 'Compare Revisions', what: 'Shows which tasks each revision of the planning document holds, side by side.', see: 'Two lists, one for each revision you choose.', how: 'Built from the Revision column of the task list on this page. The list is sample data for now.' },
  'form.mpdcmp.pick': { title: 'From and To', what: 'The older revision and the newer one you want to compare.' },

  /* ---- AD / SB ---- */
  'form.adsb': { title: 'Add Directive', what: 'Adds a new Airworthiness Directive (AD) or Service Bulletin (SB) to the tracking list.', see: 'A form with the notice\'s reference, subject, who issued it, its dates and which aircraft models it covers.', how: 'The notice appears at the top of the table, starting as Open with 0% compliance. It counts in AD / SB Open on the Command Deck. A reference that is already in the list is refused.' },
  'form.adsb.kind': { title: 'Type', what: 'AD is a legal order from an aviation authority. SB is advice from the manufacturer. Choosing AD sets the class to Mandatory. Choosing SB sets it to Recommended.' },
  'form.adsb.ref': { title: 'Reference', what: 'The official number on the notice, such as AD-2026-20-4. It must be unique in the list.' },
  'form.adsb.subject': { title: 'Subject', what: 'What the notice is about, in plain words.' },
  'form.adsb.authority': { title: 'Authority', what: 'Who issued it: EASA, FAA or OEM (the manufacturer).' },
  'form.adsb.class': { title: 'Class', what: 'Mandatory must be done for the aircraft to fly legally. Recommended and Optional are the manufacturer\'s advice.' },
  'form.adsb.issued': { title: 'Issued', what: 'The date the notice was published.' },
  'form.adsb.effective': { title: 'Effective', what: 'The date it starts to apply. It cannot be earlier than the issue date.' },
  'form.adsb.rev': { title: 'Revision', what: 'Which version of the notice this is. Use A, B, C and so on, or a dash for the original.' },
  'form.adsb.models': { title: 'Applies to', what: 'The aircraft models the notice covers. The list shows the models in your fleet.', how: 'The detail panel uses it to show which of your aircraft are affected.' },
  'form.adsb.detail': { title: 'Directive details', what: 'Everything recorded about one notice, and where you update its progress.', see: 'Its dates, who issued it, which of your aircraft it affects, and its status and compliance figure.', how: 'The aircraft affected are the ones whose model is in the notice\'s Applies to list. Compliance is a figure you enter. It is not worked out from the aircraft.' },
  'form.adsb.status': { title: 'Status', what: 'Open means nothing done. In-work means started. Complied means finished on the whole fleet. N/A means it does not apply to you.', how: 'Choosing Complied sets compliance to 100%. Choosing Open sets it to 0%. In-work needs a figure above 0 and below 100.' },
  'form.adsb.pct': { title: 'Fleet compliance %', what: 'How much of the work is done across your fleet, from 0 to 100.', how: 'The bar in the table is green at 100%, amber above 60% and red at 60% or below.' },
};
