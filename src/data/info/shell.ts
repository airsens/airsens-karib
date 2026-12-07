import type { InfoEntry } from './types';

/** The frame around every page: sidebar status box, search box, notification bell. */
export const shellInfo: Record<string, InfoEntry> = {
  'shell.fleetStatus': {
    title: 'Fleet Status (sidebar)',
    what: 'A small scoreboard that stays with you on every page, so you never lose sight of the fleet.',
    see: 'Four numbers: Ready (green) is the aircraft fit to fly. Due (amber) is the aircraft with a check coming up. Overdue (orange) is the aircraft with a task past its due date. AOG (red) is the aircraft on the ground.',
    how: 'Counted from the status of every aircraft on your register. The LIVE badge means the numbers update the moment something changes in the app, with no refresh needed.',
  },
  'shell.search': {
    title: 'Search',
    what: 'One search box for the whole app. Type what you are looking for and jump straight to it.',
    see: 'Start typing at least two letters. A list drops down with up to ten matches, each tagged with what it is: Aircraft, Work Order, Component, Defect or Part. Use the up and down arrow keys and press Enter, or just click one. Esc closes the list.',
    how: 'AirSENS looks through aircraft (registration, model, serial number, owner), work orders (number, title, assignee), components (name, part number, serial number), defects (description, ATA chapter, MEL reference, who reported it) and stock parts (part number, description). Clicking a result opens the right page and highlights that record.',
  },
  'shell.bell': {
    title: 'Notifications',
    what: 'Your alert list. It collects the things that need you to act, so you do not have to hunt for them.',
    see: 'The red number on the bell is how many alerts are active. Red alerts are urgent. Amber alerts are coming up soon. Click an alert to open the page where you can deal with it.',
    how: 'AirSENS checks your records and raises an alert for: an aircraft that is AOG, a defect past its rectify-by date, a defect due within 24 hours, an aircraft with a check due soon, a part below minimum stock, a licence expiring within 30 days, a medical certificate expiring within 14 days, and a licence that has already expired. When the problem is fixed, the alert disappears by itself.',
  },
};
