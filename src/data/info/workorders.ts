import type { InfoEntry } from './types';

/** Work Orders board and the New Work Order drawer. */
export const workOrdersInfo: Record<string, InfoEntry> = {
  'wo.page': {
    title: 'Work Orders',
    what: 'A work order is one maintenance job, for example replacing a pump. This page shows all your jobs as cards on a board. Each column is a stage, from not started to finished.',
    see: 'Five columns from left to right: Backlog, Planned, In Progress, QA / Sign-off and Closed. If your login is allowed to edit work orders, you can drag a card from one column to the next as the job moves along.',
    how: 'The cards come from the work orders saved in AirSENS. Drag a card and its stage changes at once, and the Command Deck pipeline chart updates too. The CSV and PDF buttons export the jobs that are not closed. Click any card to open the full job on the right.',
  },
  'wo.card': {
    title: 'How to read a job card',
    what: 'Each card is one job.',
    see: 'Top row: the job number and its priority (AOG and High are red, Med is amber, Low is grey). Then the title, the aircraft, and a progress bar. Under the bar: who is doing it and which zone of the aircraft, then hours used out of hours estimated, and tasks done out of tasks in total.',
    how: 'The bar is tasks done divided by total tasks. The hours are man-hours: people-hours worked so far against the estimate. When a job is dragged to Closed, all its tasks are marked done.',
    note: 'Jobs starting with [AUTO] were created by AirSENS itself, when a maintenance task on an aircraft dropped below 15% remaining after a flight was logged.',
  },
  'wo.col.backlog': {
    title: 'Backlog',
    what: 'Jobs that have been raised but not yet scheduled.',
    see: 'A long backlog means work is piling up faster than you plan it. The number on the right is how many cards are here.',
    how: 'Every job whose stage is Backlog. New jobs, including [AUTO] ones, start here.',
  },
  'wo.col.planned': {
    title: 'Planned',
    what: 'Jobs that have a plan, such as people, parts or a slot in the hangar, but have not started.',
    see: 'The number on the right is how many cards are here.',
    how: 'Every job whose stage is Planned.',
  },
  'wo.col.in-progress': {
    title: 'In Progress',
    what: 'Jobs the engineers are working on right now.',
    see: 'The number on the right is how many cards are here.',
    how: 'Every job whose stage is In Progress.',
  },
  'wo.col.qa': {
    title: 'QA / Sign-off',
    what: 'Work that is finished but waiting to be checked and signed off by a qualified person.',
    see: 'The number on the right is how many cards are here. Nothing should sit here for long.',
    how: 'Every job whose stage is QA / Sign-off.',
  },
  'wo.col.closed': {
    title: 'Closed',
    what: 'Jobs that are completely done and signed off.',
    see: 'The number on the right is how many cards are here. It only grows, because closed jobs stay on the board.',
    how: 'Every job whose stage is Closed. Closed jobs are left out of the CSV and PDF exports and out of the Open Work Orders count.',
  },

  /* ---- New Work Order drawer ---- */
  'wo.new': {
    title: 'New Work Order',
    what: 'A form for creating a new job.',
    see: 'Fill in the aircraft and a title, then the details. Only the title is required.',
    how: 'The job is saved in the Backlog column with the next work order number. It then shows on the board, on the Command Deck and on that aircraft\'s panel.',
  },
  'wo.new.aircraft': {
    title: 'Aircraft',
    what: 'Which aircraft the job is for.',
    see: 'A list of your aircraft. It starts with the first one.',
    how: 'The job is linked to the aircraft you pick.',
  },
  'wo.new.title': {
    title: 'Title',
    what: 'A short description of the job, so anyone reading the board knows what it is.',
    see: 'A text box. It cannot be empty.',
    how: 'Shown as the headline on the job card.',
  },
  'wo.new.type': {
    title: 'Type',
    what: 'What kind of job it is. Scheduled is planned routine work. Unscheduled is a fix after something went wrong. AD / SB is work ordered by a directive or bulletin. Modification is a change to the aircraft.',
    see: 'A list of four choices.',
    how: 'Saved with the job.',
  },
  'wo.new.priority': {
    title: 'Priority',
    what: 'How urgent the job is. Low and Medium can wait. High needs attention soon. AOG means an aircraft is on the ground because of it, so it comes first.',
    see: 'A list of four choices. The priority shows as a coloured tag on the card.',
    how: 'Saved with the job. The Command Deck counts AOG-priority jobs in its critical line.',
  },
  'wo.new.hours': {
    title: 'Est. Man-Hours',
    what: 'Your best guess at how many people-hours the job will take. Two engineers working 4 hours is 8 man-hours.',
    see: 'A number.',
    how: 'Shown on the card as hours used out of this estimate. Hours used start at 0.',
  },
  'wo.new.due': {
    title: 'Due Date',
    what: 'The day the job should be finished.',
    see: 'It starts as 14 days from today.',
    how: 'Saved with the job.',
  },
  'wo.new.assignee': {
    title: 'Assignee',
    what: 'The engineer who is responsible for the job.',
    see: 'A text box. If you leave it empty the card shows Unassigned.',
    how: 'Shown on the card.',
  },
  'wo.new.zone': {
    title: 'Zone',
    what: 'The area of the aircraft where the work is, for example ENG-2 for the number 2 engine.',
    see: 'A text box. If you leave it empty the card shows a dash.',
    how: 'Shown on the card.',
  },
};
