// ============================================================
// AirSENS central store — single source of truth.
// Persists to localStorage now; swap `persist`/`load` for API
// calls later and the rest of the app is unchanged.
// ============================================================
import { demoRepairs } from '../lib/structural';
import type { StructuralRepair } from '../lib/structural';
import { defaultProfile, defaultSettings, normSettings } from '../lib/structProfile';
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type {
  Aircraft, Engine, FlightLog, Defect, MELItem, User, WorkOrder,
  Component, AuditEntry, Organization, InventoryItem, Resource, Invoice, Inspection, ADSB,
  CorrosionFinding, StructProfile, StructSettings,
} from '../data/types';
import {
  aircraft as seedAircraft, engines as seedEngines, flightLogs as seedFlights,
  defects as seedDefects, mel as seedMel, workOrders as seedWO,
  components as seedComponents, adsb as seedAdsb, seedUsers, organizations as seedOrgs, inventory as seedInventory,
} from '../data/seed';
import { seedResources, seedInvoices } from '../data/seedExtra';

const KEY = 'airsens.state.v1';
const SESSION = 'airsens.session.v1';
const SEED_VERSION = 'v6'; // bump this whenever seed data changes
const SEED_VERSION_KEY = 'airsens.seed.version';

interface State {
  aircraft: Aircraft[];
  engines: Engine[];
  flightLogs: FlightLog[];
  defects: Defect[];
  mel: MELItem[];
  workOrders: WorkOrder[];
  components: Component[];
  adsb: ADSB[];
  structRepairs: (StructuralRepair & { aircraftId: string })[];
  corrosion: CorrosionFinding[];
  structProfiles: Record<string, StructProfile>;
  structCfg: StructSettings;
  users: User[];
  organizations: Organization[];
  audit: AuditEntry[];
  inventory: InventoryItem[];
  resources: Resource[];
  invoices: Invoice[];
  inspections: Inspection[];
}

function freshState(): State {
  return {
    aircraft: structuredClone(seedAircraft),
    engines: structuredClone(seedEngines),
    flightLogs: structuredClone(seedFlights),
    defects: structuredClone(seedDefects),
    mel: structuredClone(seedMel),
    workOrders: structuredClone(seedWO),
    components: structuredClone(seedComponents),
    adsb: structuredClone(seedAdsb),
    // the six example repairs belong to the first aircraft only; the others start empty
    structRepairs: demoRepairs.map(r => ({ ...r, aircraftId: seedAircraft[0]?.id ?? '' })),
    corrosion: [],
    structProfiles: {},
    structCfg: defaultSettings(),
    users: structuredClone(seedUsers),
    organizations: structuredClone(seedOrgs),
    audit: [],
    inventory: structuredClone(seedInventory),
    resources: structuredClone(seedResources),
    invoices: structuredClone(seedInvoices),
    inspections: [],
  };
}

function load(): State {
  try {
    // if seed was updated, clear old localStorage so users get fresh data
    const savedVersion = localStorage.getItem(SEED_VERSION_KEY);
    if (savedVersion !== SEED_VERSION) {
      localStorage.removeItem(KEY);
      localStorage.setItem(SEED_VERSION_KEY, SEED_VERSION);
      return freshState();
    }
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const fresh = freshState();
      return { ...fresh, ...parsed, organizations: parsed.organizations ?? fresh.organizations };
    }
  } catch { /* ignore */ }
  return freshState();
}

const MEL_DAYS = { A: 0, B: 3, C: 10, D: 120 } as const;
function melCatFor(severity: Defect['severity'], safetyCritical: boolean): Defect['melCategory'] {
  if (safetyCritical) return 'A';
  if (severity === 'critical') return 'B';
  if (severity === 'major') return 'C';
  return 'D';
}

// ---- flight rollup: add hours/cycles to airframe, engines, components ----
export interface FlightEntry {
  aircraftId: string; date: string; from: string; to: string;
  blockHours: number; cycles: number; payloadKg: number; loadFactor: number;
  hardLanding?: boolean; hardLandingNote?: string;
}

interface Store extends State {
  currentUser: User | null;
  login: (email: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  can: (module: string, perm: 'view' | 'read' | 'write' | 'edit') => boolean;
  logFlight: (e: FlightEntry) => void;
  raiseDefect: (d: Partial<Defect> & { aircraftId: string; description: string; severity: Defect['severity']; safetyCritical: boolean; ata: string }) => void;
  closeDefect: (id: string) => void;
  createWorkOrder: (wo: { aircraftId: string; title: string; type: WorkOrder['type']; priority: WorkOrder['priority']; manHoursEst: number; assignee: string; zone: string; dueDate: string }) => void;
  moveWorkOrder: (id: string, to: WorkOrder['state']) => void;
  updateWorkOrder: (id: string, patch: Partial<WorkOrder>) => void;
  addPart: (p: Omit<InventoryItem, 'id'>) => { ok: boolean; error?: string };
  addResource: (r: Omit<Resource, 'id' | 'addedBy' | 'addedDate'>) => string;
  updateResource: (id: string, patch: Partial<Resource>) => void;
  addInvoice: (i: Omit<Invoice, 'id' | 'no' | 'createdBy' | 'amount'>) => string;
  updateInvoice: (id: string, patch: Partial<Invoice>) => void;
  scheduleInspection: (i: { aircraftId: string; programme: string; title: string; dueDate: string; assignee: string; notes: string }) => string;
  installComponent: (c: { aircraftId: string; name: string; pn: string; sn: string; category: Component['category']; position: string; parentId: string | null; tbo: number; sinceOverhaul: number; lifeLimit: number | null; sinceNew: number }) => { ok: boolean; error?: string };
  removeComponent: (id: string) => void;
  addStructRepair: (aircraftId: string, r: Omit<StructuralRepair, 'id'>) => string;
  removeStructRepair: (id: string) => void;
  addCorrosion: (f: Omit<CorrosionFinding, 'id' | 'loggedBy'>) => string;
  updateCorrosion: (id: string, patch: Partial<Pick<CorrosionFinding, 'status' | 'notes' | 'level'>>) => void;
  setStructProfile: (aircraftId: string, patch: Partial<StructProfile>) => void;
  setStructSettings: (patch: { shortHaulMaxHours?: number; longHaulMaxHours?: number; envSeverity?: Partial<StructSettings['envSeverity']> }) => void;
  addDirective: (d: Omit<ADSB, 'id'>) => { ok: boolean; error?: string };
  updateDirective: (id: string, patch: Partial<ADSB>) => void;
  addUser: (u: Omit<User, 'id' | 'createdAt'>) => void;
  updateUser: (id: string, patch: Partial<User>) => void;
  removeUser: (id: string) => void;
  addOrganization: (o: Omit<Organization, 'id' | 'createdAt'>) => void;
  updateOrganization: (id: string, patch: Partial<Organization>) => void;
  removeOrganization: (id: string) => void;
  resetData: () => void;
}

const Ctx = createContext<Store | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<State>(load);
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try { const s = sessionStorage.getItem(SESSION); return s ? JSON.parse(s) : null; } catch { return null; }
  });

  const lastWritten = React.useRef<string | null>(null);
  useEffect(() => {
    try { const str = JSON.stringify(state); lastWritten.current = str; localStorage.setItem(KEY, str); } catch { /* quota */ }
  }, [state]);

  // pick up changes saved from another browser tab (for example an admin editing a user)
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== KEY || e.newValue === null || e.newValue === lastWritten.current) return;
      setState(load());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // keep the signed-in person's role and permissions in step with the saved user list,
  // so an admin's change applies without signing out and back in
  useEffect(() => {
    setCurrentUser(cu => {
      if (!cu) return cu;
      const fresh = state.users.find(u => u.id === cu.id);
      if (!fresh || JSON.stringify(fresh) === JSON.stringify(cu)) return cu;
      try { sessionStorage.setItem(SESSION, JSON.stringify(fresh)); } catch { /* ignore */ }
      return fresh;
    });
  }, [state.users]);

  // audit helper — uses ref so it's never stale without re-creating actions
  const currentUserRef = React.useRef(currentUser);
  useEffect(() => { currentUserRef.current = currentUser; }, [currentUser]);

  const audit = useCallback((action: string, detail: string) => {
    const u = currentUserRef.current;
    setState(s => ({ ...s, audit: [{
      id: `AUD${Date.now()}`, ts: new Date().toISOString(),
      userId: u?.id ?? 'anon', userName: u?.name ?? 'Anonymous',
      action, detail,
    }, ...s.audit].slice(0, 500) }));
  }, []); // stable — uses ref internally

  const login: Store['login'] = (email, password) => {
    const u = state.users.find(x => x.email.toLowerCase() === email.toLowerCase().trim());
    if (!u) return { ok: false, error: 'No account found for that email.' };
    if (!u.active) return { ok: false, error: 'This account is deactivated. Contact your admin.' };
    if (u.password !== password) return { ok: false, error: 'Incorrect password.' };
    setCurrentUser(u);
    sessionStorage.setItem(SESSION, JSON.stringify(u));
    return { ok: true };
  };

  const logout = () => { setCurrentUser(null); sessionStorage.removeItem(SESSION); };

  const can: Store['can'] = (module, perm) => {
    if (!currentUser) return false;
    if (currentUser.role === 'superadmin' || currentUser.role === 'org-admin') return true;
    return currentUser.permissions[module]?.includes(perm) ?? false;
  };

  const recomputeStatus = (ac: Aircraft): Aircraft => {
    // derive status from nearest maintenance threshold
    let minMarginPct = 100;
    (ac.maintProgram ?? []).forEach(t => {
      let remaining = Infinity, span = 1;
      if (t.intervalType === 'hours') { remaining = (t.lastDoneHours + t.interval) - ac.totalHours; span = t.interval; }
      else if (t.intervalType === 'cycles') { remaining = (t.lastDoneCycles + t.interval) - ac.totalCycles; span = t.interval; }
      else {
        const next = new Date(t.lastDoneDate); next.setDate(next.getDate() + t.interval);
        remaining = (next.getTime() - Date.now()) / 864e5; span = t.interval;
      }
      minMarginPct = Math.min(minMarginPct, (remaining / span) * 100);
    });
    let status: Aircraft['status'] = 'airworthy';
    if (minMarginPct < 0) status = 'overdue';
    else if (minMarginPct < 15) status = 'due-soon';
    if (ac.status === 'aog') status = 'aog'; // AOG sticks until cleared elsewhere
    return { ...ac, status };
  };

  const logFlight: Store['logFlight'] = (e) => {
    setState(s => {
      const flightLogs: FlightLog[] = [{
        id: `FL${Date.now()}`,
        date: e.date, aircraftId: e.aircraftId, from: e.from, to: e.to,
        blockHours: e.blockHours, cycles: e.cycles,
        engineHours: e.blockHours, engineCycles: e.cycles,
        payloadKg: e.payloadKg, loadFactor: e.loadFactor,
        loggedBy: currentUser?.name ?? 'Unknown',
        ...(e.hardLanding ? { hardLanding: true, hardLandingNote: (e.hardLandingNote ?? '').trim() } : {}),
      }, ...s.flightLogs];

      const aircraft = s.aircraft.map(a => a.id === e.aircraftId
        ? recomputeStatus({ ...a, totalHours: +(a.totalHours + e.blockHours).toFixed(1), totalCycles: a.totalCycles + e.cycles, lastFlight: e.date })
        : a);

      const engines = s.engines.map(en => en.aircraftId === e.aircraftId
        ? { ...en, hours: +(en.hours + e.blockHours).toFixed(1), cycles: en.cycles + e.cycles, sinceOverhaul: +(en.sinceOverhaul + e.blockHours).toFixed(1) }
        : en);

      const components = s.components.map(c => c.aircraftId === e.aircraftId
        ? { ...c, sinceOverhaul: +(c.sinceOverhaul + e.blockHours).toFixed(1), sinceNew: +(c.sinceNew + e.blockHours).toFixed(1), installedHours: +(c.installedHours + e.blockHours).toFixed(1) }
        : c);

      // ── Phase 1: Auto-WO generation from maintenance thresholds ──────────
      // After rolling hours, scan this aircraft's maintProgram tasks.
      // If any task drops below 15% remaining AND no open WO exists for it → auto-create.
      const updatedAc = aircraft.find(a => a.id === e.aircraftId);
      const autoWOs: WorkOrder[] = [];
      if (updatedAc?.maintProgram) {
        updatedAc.maintProgram.forEach(t => {
          let remaining = Infinity, span = 1;
          if (t.intervalType === 'hours') { remaining = (t.lastDoneHours + t.interval) - updatedAc.totalHours; span = t.interval; }
          else if (t.intervalType === 'cycles') { remaining = (t.lastDoneCycles + t.interval) - updatedAc.totalCycles; span = t.interval; }
          else {
            const next = new Date(t.lastDoneDate); next.setDate(next.getDate() + t.interval);
            remaining = (next.getTime() - Date.now()) / 864e5; span = t.interval;
          }
          const pct = (remaining / span) * 100;
          // only auto-create if below 15% AND no matching open WO already exists
          const alreadyOpen = s.workOrders.some(w =>
            w.aircraftId === e.aircraftId &&
            w.state !== 'closed' &&
            w.title.includes(t.code)
          );
          if (pct < 15 && !alreadyOpen) {
            const dueDate = new Date();
            if (t.intervalType === 'hours') dueDate.setDate(dueDate.getDate() + Math.max(1, Math.round(remaining / (updatedAc.utilizationDaily || 3))));
            else dueDate.setDate(dueDate.getDate() + Math.max(1, Math.round(remaining)));
            autoWOs.push({
              id: `WO-AUTO-${t.id}-${Date.now()}`,
              wo: `WO-${new Date().getFullYear().toString().slice(-2)}-${1000 + s.workOrders.length + autoWOs.length + 1}`,
              title: `[AUTO] ${t.label} — ${updatedAc.registration}`,
              aircraftId: e.aircraftId,
              type: 'scheduled',
              priority: pct < 0 ? 'high' : 'med',
              state: 'backlog',
              manHoursEst: 4,
              manHoursActual: 0,
              assignee: '',
              zone: 'All zones',
              openedDate: new Date().toISOString().slice(0, 10),
              dueDate: dueDate.toISOString().slice(0, 10),
              tasks: 1, tasksDone: 0,
            });
          }
        });
      }

      const workOrders = autoWOs.length > 0 ? [...autoWOs, ...s.workOrders] : s.workOrders;
      return { ...s, flightLogs, aircraft, engines, components, workOrders };
    });
    audit('Logged flight', `${e.aircraftId} · ${e.from}→${e.to} · ${e.blockHours}h / ${e.cycles}c${e.hardLanding ? ' · HARD LANDING' : ''}`);
  };

  const raiseDefect: Store['raiseDefect'] = (d) => {
    const cat = melCatFor(d.severity, d.safetyCritical);
    const raised = d.raisedDate ?? new Date().toISOString().slice(0, 10);
    const due = new Date(raised); due.setDate(due.getDate() + MEL_DAYS[cat!]);
    const defect: Defect = {
      id: `DEF${Date.now()}`, aircraftId: d.aircraftId, ata: d.ata,
      description: d.description, severity: d.severity, safetyCritical: d.safetyCritical,
      melCategory: cat, raisedDate: raised, dueDate: due.toISOString().slice(0, 10),
      status: 'open', melRef: cat ? `MEL-${d.ata}-${Math.floor(Math.random() * 90 + 10)}` : null,
      reportedBy: currentUser?.name ?? 'Unknown', closedDate: null,
    };
    setState(s => {
      // safety-critical (Cat A) grounds the aircraft; always increment defectsOpen
      const aircraft = s.aircraft.map(a => {
        if (a.id !== d.aircraftId) return a;
        return { ...a, defectsOpen: a.defectsOpen + 1, ...(d.safetyCritical ? { status: 'aog' as const } : {}) };
      });
      return { ...s, defects: [defect, ...s.defects], aircraft };
    });
    audit('Raised defect', `${d.aircraftId} · ATA ${d.ata} · ${d.severity}${d.safetyCritical ? ' (MEL A — AOG)' : ` (MEL ${cat})`}`);
  };

  const closeDefect: Store['closeDefect'] = (id) => {
    setState(s => {
      const defect = s.defects.find(x => x.id === id);
      if (!defect) return s;
      const defects = s.defects.map(x => x.id === id
        ? { ...x, status: 'closed' as const, closedDate: new Date().toISOString().slice(0, 10) }
        : x);
      // recalculate aircraft defectsOpen and clear AOG if no remaining Cat-A open defects
      const aircraft = s.aircraft.map(a => {
        if (a.id !== defect.aircraftId) return a;
        const openCount = defects.filter(d => d.aircraftId === a.id && d.status !== 'closed').length;
        const hasAog = defects.some(d => d.aircraftId === a.id && d.status !== 'closed' && d.melCategory === 'A');
        return { ...a, defectsOpen: openCount, ...(a.status === 'aog' && !hasAog ? { status: 'airworthy' as const } : {}) };
      });
      return { ...s, defects, aircraft };
    });
    audit('Closed defect', id);
  };

  const createWorkOrder: Store['createWorkOrder'] = (w) => {
    setState(s => {
      const seq = s.workOrders.length + 1;
      const wo: WorkOrder = {
        id: `WO${Date.now()}`,
        wo: `WO-26-${String(1000 + seq)}`,
        title: w.title, aircraftId: w.aircraftId, type: w.type, priority: w.priority,
        state: 'backlog', manHoursEst: w.manHoursEst, manHoursActual: 0,
        assignee: w.assignee || 'Unassigned', zone: w.zone || '—',
        openedDate: new Date().toISOString().slice(0, 10), dueDate: w.dueDate,
        tasks: 1, tasksDone: 0,
      };
      return { ...s, workOrders: [wo, ...s.workOrders] };
    });
    audit('Created work order', `${w.title} · ${w.aircraftId} · ${w.priority}`);
  };

  const moveWorkOrder: Store['moveWorkOrder'] = (id, to) => {
    setState(s => ({ ...s, workOrders: s.workOrders.map(w => {
      if (w.id !== id) return w;
      // closing marks all tasks done; reopening from closed resets actuals sensibly
      const tasksDone = to === 'closed' ? w.tasks : Math.min(w.tasksDone, w.tasks);
      return { ...w, state: to, tasksDone };
    }) }));
  };

  const updateWorkOrder: Store['updateWorkOrder'] = (id, patch) => {
    setState(s => ({ ...s, workOrders: s.workOrders.map(w => {
      if (w.id !== id) return w;
      const next = { ...w, ...patch };
      next.tasksDone = Math.max(0, Math.min(next.tasksDone, next.tasks));
      next.manHoursActual = Math.max(0, +(+next.manHoursActual).toFixed(1));
      return next;
    }) }));
    audit('Updated work order', id);
  };

  const addPart: Store['addPart'] = (p) => {
    const pn = p.pn.trim();
    if (state.inventory.some(i => i.pn.toLowerCase() === pn.toLowerCase())) {
      return { ok: false, error: `Part number ${pn} is already in Inventory.` };
    }
    const item: InventoryItem = { ...p, pn, id: `INV${Date.now()}` };
    setState(s => ({ ...s, inventory: [item, ...s.inventory] }));
    audit('Added part', `${pn} · ${p.description} · qty ${p.qty}`);
    return { ok: true };
  };

  const addResource: Store['addResource'] = (r) => {
    const prefix = r.type === 'Manual' ? 'MN' : 'TL';
    const nums = state.resources.filter(x => x.id.startsWith(prefix + '-')).map(x => parseInt(x.id.slice(3), 10)).filter(n => !isNaN(n));
    const id = `${prefix}-${String((nums.length ? Math.max(...nums) : (prefix === 'MN' ? 100 : 0)) + 1).padStart(3, '0')}`;
    const res: Resource = { ...r, id, addedBy: currentUser?.name ?? 'Unknown', addedDate: new Date().toISOString().slice(0, 10) };
    setState(s => ({ ...s, resources: [...s.resources, res] }));
    audit('Added resource', `${id} · ${r.name} · ${r.type}`);
    return id;
  };
  const updateResource: Store['updateResource'] = (id, patch) => {
    setState(s => ({ ...s, resources: s.resources.map(x => x.id === id ? { ...x, ...patch } : x) }));
    audit('Updated resource', id);
  };

  const nextDocNo = (invoices: Invoice[], prefix: 'QUO' | 'INV') => {
    const yy = new Date().getFullYear().toString().slice(-2);
    const nums = invoices.filter(i => i.no.startsWith(prefix + '-')).map(i => parseInt(i.no.split('-')[2], 10)).filter(n => !isNaN(n));
    return `${prefix}-${yy}-${String((nums.length ? Math.max(...nums) : 0) + 1).padStart(4, '0')}`;
  };
  const addInvoice: Store['addInvoice'] = (i) => {
    const no = nextDocNo(state.invoices, i.status === 'quote' ? 'QUO' : 'INV');
    const amount = +i.lines.reduce((s, l) => s + l.qty * l.unitPrice, 0).toFixed(2);
    const inv: Invoice = { ...i, id: `INV${Date.now()}`, no, amount, createdBy: currentUser?.name ?? 'Unknown' };
    setState(s => ({ ...s, invoices: [inv, ...s.invoices] }));
    audit('Created ' + (i.status === 'quote' ? 'quotation' : 'invoice'), `${no} · ${i.client} · ${i.cur} ${amount}`);
    return no;
  };
  const updateInvoice: Store['updateInvoice'] = (id, patch) => {
    setState(s => {
      const cur = s.invoices.find(x => x.id === id);
      if (!cur) return s;
      const next = { ...cur, ...patch };
      // converting a quotation into an invoice gives it a fresh INV number
      if (cur.status === 'quote' && next.status !== 'quote' && next.no.startsWith('QUO-')) next.no = nextDocNo(s.invoices, 'INV');
      return { ...s, invoices: s.invoices.map(x => x.id === id ? next : x) };
    });
    audit('Updated invoice', id);
  };

  const scheduleInspection: Store['scheduleInspection'] = (i) => {
    const woId = `WO${Date.now()}`;
    const ac = state.aircraft.find(a => a.id === i.aircraftId);
    setState(s => {
      const wo: WorkOrder = {
        id: woId,
        wo: `WO-26-${String(1000 + s.workOrders.length + 1)}`,
        title: `[INSP] ${i.programme}: ${i.title}${ac ? ` — ${ac.registration}` : ''}`,
        aircraftId: i.aircraftId, type: 'scheduled', priority: 'med', state: 'backlog',
        manHoursEst: 8, manHoursActual: 0, assignee: i.assignee || 'Unassigned', zone: 'Structure',
        openedDate: new Date().toISOString().slice(0, 10), dueDate: i.dueDate, tasks: 1, tasksDone: 0,
      };
      const insp: Inspection = {
        id: `INSP${Date.now()}`, ...i, woId, createdBy: currentUserRef.current?.name ?? 'Unknown',
        createdDate: new Date().toISOString().slice(0, 10),
      };
      return { ...s, workOrders: [wo, ...s.workOrders], inspections: [insp, ...s.inspections] };
    });
    audit('Scheduled inspection', `${i.programme} · ${i.aircraftId} · due ${i.dueDate}`);
    return woId;
  };

  const installComponent: Store['installComponent'] = (c) => {
    const pn = c.pn.trim(), sn = c.sn.trim();
    const same = state.components.find(x => x.pn.toLowerCase() === pn.toLowerCase() && x.sn.toLowerCase() === sn.toLowerCase());
    if (same && same.aircraftId) {
      const where = state.aircraft.find(a => a.id === same.aircraftId)?.registration ?? same.aircraftId;
      return { ok: false, error: `Serial ${sn} of part ${pn} is already fitted to ${where}. Remove it there first.` };
    }
    const ac = state.aircraft.find(a => a.id === c.aircraftId);
    if (!ac) return { ok: false, error: 'Choose an aircraft.' };
    const life = c.lifeLimit ?? c.tbo;
    const used = c.lifeLimit ? c.sinceNew : c.sinceOverhaul;
    const pct = life ? (used / life) * 100 : 0;
    const status: Component['status'] = pct >= 100 ? 'overdue' : pct > 85 ? 'due-soon' : 'airworthy';
    setState(s => {
      if (same) {
        // a part that was taken off earlier goes back on with its history kept
        return { ...s, components: s.components.map(x => x.id === same.id ? { ...x, aircraftId: c.aircraftId, parentId: c.parentId, position: c.position, installedHours: ac.totalHours, status } : x) };
      }
      const item: Component = {
        id: `C${Date.now()}`, pn, sn, name: c.name.trim(), category: c.category, aircraftId: c.aircraftId,
        parentId: c.parentId, position: c.position.trim() || '—', status, installedHours: ac.totalHours,
        tbo: c.tbo, sinceOverhaul: c.sinceOverhaul, lifeLimit: c.lifeLimit, sinceNew: c.sinceNew,
      };
      return { ...s, components: [...s.components, item] };
    });
    audit('Installed component', `${c.name.trim()} · ${pn} / ${sn} · ${ac.registration}`);
    return { ok: true };
  };

  const removeComponent: Store['removeComponent'] = (id) => {
    const c = state.components.find(x => x.id === id);
    if (!c) return;
    setState(s => ({ ...s, components: s.components.map(x => (x.id === id || x.parentId === id) ? { ...x, aircraftId: null, parentId: null } : x) }));
    audit('Removed component', `${c.name} · ${c.pn} / ${c.sn}`);
  };

  const addStructRepair: Store['addStructRepair'] = (aircraftId, r) => {
    const max = state.structRepairs.reduce((m, x) => Math.max(m, parseInt(x.id.replace(/\D/g, ''), 10) || 0), 0);
    const id = `RPR-${String(max + 1).padStart(3, '0')}`;
    setState(s => ({ ...s, structRepairs: [...s.structRepairs, { ...r, id, aircraftId }] }));
    const reg = state.aircraft.find(a => a.id === aircraftId)?.registration ?? aircraftId;
    audit('Logged structural repair', `${id} · ${reg} · ${r.location} · ${r.loadPath}`);
    return id;
  };

  const removeStructRepair: Store['removeStructRepair'] = (id) => {
    const r = state.structRepairs.find(x => x.id === id);
    if (!r) return;
    setState(s => ({ ...s, structRepairs: s.structRepairs.filter(x => x.id !== id) }));
    audit('Removed structural repair', `${id} · ${r.location}`);
  };

  const addCorrosion: Store['addCorrosion'] = (f) => {
    const max = state.corrosion.reduce((m, x) => Math.max(m, parseInt(x.id.replace(/\D/g, ''), 10) || 0), 0);
    const id = `COR-${String(max + 1).padStart(3, '0')}`;
    const item: CorrosionFinding = { ...f, id, location: f.location.trim(), notes: f.notes.trim(), loggedBy: currentUser?.name ?? 'Unknown' };
    setState(s => ({ ...s, corrosion: [item, ...s.corrosion] }));
    const reg = state.aircraft.find(a => a.id === f.aircraftId)?.registration ?? f.aircraftId;
    audit('Recorded corrosion', `${id} · ${reg} · ${f.member} · ${f.loadPath} · level ${f.level}`);
    return id;
  };

  const updateCorrosion: Store['updateCorrosion'] = (id, patch) => {
    const c = state.corrosion.find(x => x.id === id);
    if (!c) return;
    setState(s => ({ ...s, corrosion: s.corrosion.map(x => x.id === id ? { ...x, ...patch } : x) }));
    audit('Updated corrosion record', `${id}${patch.status ? ` · ${patch.status}` : ''}`);
  };

  const setStructProfile: Store['setStructProfile'] = (aircraftId, patch) => {
    setState(s => {
      const cur = s.structProfiles[aircraftId] ?? defaultProfile();
      const next = { ...cur, ...patch };
      next.priorHardLandings = Math.max(0, Math.min(999, Math.round(next.priorHardLandings || 0)));
      return { ...s, structProfiles: { ...s.structProfiles, [aircraftId]: next } };
    });
    const reg = state.aircraft.find(a => a.id === aircraftId)?.registration ?? aircraftId;
    audit('Updated structural profile', `${reg}${patch.environment ? ` · environment ${patch.environment}` : ''}${patch.priorHardLandings !== undefined ? ` · earlier hard landings ${patch.priorHardLandings}` : ''}`);
  };

  const setStructSettings: Store['setStructSettings'] = (patch) => {
    setState(s => {
      const cur = normSettings(s.structCfg);
      const sev = { ...cur.envSeverity };
      (Object.keys(patch.envSeverity ?? {}) as (keyof typeof sev)[]).forEach(k => {
        const v = Math.round(Number(patch.envSeverity![k]));
        if (!isNaN(v)) sev[k] = Math.max(1, Math.min(5, v));
      });
      const sh = patch.shortHaulMaxHours === undefined ? cur.shortHaulMaxHours : Math.max(0.5, Math.min(12, Number(patch.shortHaulMaxHours) || cur.shortHaulMaxHours));
      const loRaw = patch.longHaulMaxHours === undefined ? cur.longHaulMaxHours : Math.max(1, Math.min(24, Number(patch.longHaulMaxHours) || cur.longHaulMaxHours));
      const lo = Math.max(loRaw, sh);
      return { ...s, structCfg: { shortHaulMaxHours: sh, longHaulMaxHours: lo, envSeverity: sev } };
    });
    audit('Changed structural assumptions', JSON.stringify(patch));
  };

  const addDirective: Store['addDirective'] = (d) => {
    const ref = d.ref.trim();
    if (state.adsb.some(a => a.ref.toLowerCase() === ref.toLowerCase())) return { ok: false, error: `${ref} is already in the list.` };
    const item: ADSB = { ...d, ref, id: `ADSB${Date.now()}` };
    setState(s => ({ ...s, adsb: [item, ...s.adsb] }));
    audit('Added directive', `${ref} · ${d.subject}`);
    return { ok: true };
  };

  const updateDirective: Store['updateDirective'] = (id, patch) => {
    const a = state.adsb.find(x => x.id === id);
    if (!a) return;
    setState(s => ({ ...s, adsb: s.adsb.map(x => {
      if (x.id !== id) return x;
      const n = { ...x, ...patch };
      if (patch.compliance !== undefined) n.compliance = Math.max(0, Math.min(100, Math.round(patch.compliance)));
      if (patch.status === 'complied') n.compliance = 100;
      return n;
    }) }));
    audit('Updated directive', `${a.ref}${patch.status ? ` · ${patch.status}` : ''}${patch.compliance !== undefined ? ` · ${patch.compliance}%` : ''}`);
  };

  const addUser: Store['addUser'] = (u) => {
    const user: User = { ...u, id: `U-${Date.now()}`, createdAt: new Date().toISOString().slice(0, 10) };
    setState(s => ({ ...s, users: [...s.users, user] }));
    audit('Created user', `${u.name} · ${u.role}`);
  };
  const updateUser: Store['updateUser'] = (id, patch) => {
    setState(s => ({ ...s, users: s.users.map(u => u.id === id ? { ...u, ...patch } : u) }));
    audit('Updated user', id);
  };
  const removeUser: Store['removeUser'] = (id) => {
    setState(s => ({ ...s, users: s.users.filter(u => u.id !== id) }));
    audit('Removed user', id);
  };

  const addOrganization: Store['addOrganization'] = (o) => {
    const org: Organization = { ...o, id: `ORG${Date.now()}`, createdAt: new Date().toISOString().slice(0, 10) };
    setState(s => ({ ...s, organizations: [...s.organizations, org] }));
    audit('Created organisation', `${o.name} · ${o.plan}`);
  };
  const updateOrganization: Store['updateOrganization'] = (id, patch) => {
    setState(s => ({ ...s, organizations: s.organizations.map(o => o.id === id ? { ...o, ...patch } : o) }));
    audit('Updated organisation', id);
  };
  const removeOrganization: Store['removeOrganization'] = (id) => {
    setState(s => ({ ...s, organizations: s.organizations.filter(o => o.id !== id) }));
    audit('Removed organisation', id);
  };

  const resetData = () => { setState(freshState()); audit('Reset demo data', 'full reset'); };

  // org-scoped user list: superadmins see all, org-admins see only their org
  const scopedUsers = (currentUser?.role === 'superadmin')
    ? state.users
    : state.users.filter(u => u.orgId === currentUser?.orgId);

  const value: Store = {
    ...state,
    users: scopedUsers,   // org-scoped — superadmins see all, org-admins see own org only
    currentUser, login, logout, can,
    logFlight, raiseDefect, closeDefect, createWorkOrder, moveWorkOrder, updateWorkOrder,
    addPart, addResource, updateResource, addInvoice, updateInvoice, scheduleInspection, installComponent, removeComponent, addDirective, updateDirective, addStructRepair, removeStructRepair, addCorrosion, updateCorrosion, setStructProfile, setStructSettings,
    addUser, updateUser, removeUser,
    addOrganization, updateOrganization, removeOrganization,
    resetData,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export const useStore = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('useStore must be used inside StoreProvider');
  return c;
};
