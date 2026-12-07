import type { Resource, Invoice } from './types';

const daysFromNow = (n: number) => {
  const d = new Date(); d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

/** Sample tools and manuals. Calibration dates are set relative to today so the statuses make sense. */
export const seedResources: Resource[] = [
  { id: 'TL-001', name: 'Torque wrench 3/4"', type: 'Tool', serial: 'TW-34-0192', location: 'Tool crib A', calDue: daysFromNow(120), calIntervalDays: 365, lastCalDate: daysFromNow(-245), revision: '', notes: '', addedBy: 'Sample data', addedDate: daysFromNow(-245) },
  { id: 'TL-002', name: 'Borescope kit XL', type: 'Tool', serial: 'BK-XL-0311', location: 'NDT room', calDue: daysFromNow(21), calIntervalDays: 365, lastCalDate: daysFromNow(-344), revision: '', notes: '', addedBy: 'Sample data', addedDate: daysFromNow(-344) },
  { id: 'TL-003', name: 'Hydraulic test rig', type: 'GSE', serial: 'HTR-7731', location: 'Hangar 2', calDue: daysFromNow(-12), calIntervalDays: 365, lastCalDate: daysFromNow(-377), revision: '', notes: '', addedBy: 'Sample data', addedDate: daysFromNow(-377) },
  { id: 'MN-101', name: 'AMM Rev 42 — B737', type: 'Manual', serial: '', location: 'Technical library', calDue: null, calIntervalDays: 0, lastCalDate: null, revision: 'Rev 42', notes: '', addedBy: 'Sample data', addedDate: daysFromNow(-120) },
  { id: 'MN-102', name: 'IPC Rev 38 — A320', type: 'Manual', serial: '', location: 'Technical library', calDue: null, calIntervalDays: 0, lastCalDate: null, revision: 'Rev 38', notes: '', addedBy: 'Sample data', addedDate: daysFromNow(-120) },
  { id: 'TL-004', name: 'Jacking set 40T', type: 'GSE', serial: 'JS-40-0058', location: 'Hangar 1', calDue: daysFromNow(24), calIntervalDays: 365, lastCalDate: daysFromNow(-341), revision: '', notes: '', addedBy: 'Sample data', addedDate: daysFromNow(-341) },
];

/** Sample quotations and invoices. */
export const seedInvoices: Invoice[] = [
  { id: 'INV-S1', no: 'INV-26-0412', client: 'IslandHopper', status: 'paid', cur: 'USD', date: '2026-05-20', validUntil: '2026-06-19', lines: [{ description: 'Maintenance services (sample)', qty: 1, unitPrice: 48250 }], amount: 48250, notes: '', createdBy: 'Sample data' },
  { id: 'INV-S2', no: 'INV-26-0413', client: 'Tropic Wings', status: 'sent', cur: 'EUR', date: '2026-05-24', validUntil: '2026-06-23', lines: [{ description: 'Maintenance services (sample)', qty: 1, unitPrice: 12900 }], amount: 12900, notes: '', createdBy: 'Sample data' },
  { id: 'INV-S3', no: 'QUO-26-0088', client: 'Leeward Charter', status: 'quote', cur: 'USD', date: '2026-05-28', validUntil: '2026-06-27', lines: [{ description: 'Maintenance services (sample)', qty: 1, unitPrice: 76400 }], amount: 76400, notes: '', createdBy: 'Sample data' },
  { id: 'INV-S4', no: 'INV-26-0414', client: 'Caribbean Cargo', status: 'overdue', cur: 'USD', date: '2026-04-30', validUntil: '2026-05-30', lines: [{ description: 'Maintenance services (sample)', qty: 1, unitPrice: 33100 }], amount: 33100, notes: '', createdBy: 'Sample data' },
  { id: 'INV-S5', no: 'INV-26-0415', client: 'Antilles Gov', status: 'paid', cur: 'USD', date: '2026-05-12', validUntil: '2026-06-11', lines: [{ description: 'Maintenance services (sample)', qty: 1, unitPrice: 154000 }], amount: 154000, notes: '', createdBy: 'Sample data' },
];
