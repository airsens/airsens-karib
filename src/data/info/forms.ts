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
};
