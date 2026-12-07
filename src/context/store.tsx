// ============================================================
// AirSENS central store — single source of truth.
// Persists to localStorage now; swap `persist`/`load` for API
// calls later and the rest of the app is unchanged.
// ============================================================
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type {
  Aircraft, Engine, FlightLog, Defect, MELItem, User, WorkOrder,
  Component, AuditEntry, Organization,
} from '../data/types';
import {
  aircraft as seedAircraft, engines as seedEngines, flightLogs as seedFlights,
  defects as seedDefects, mel as seedMel, workOrders as seedWO,
  components as seedComponents, seedUsers, organizations as seedOrgs,
} from '../data/seed';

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
  users: User[];
  organizations: Organization[];
  audit: AuditEntry[];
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
    users: structuredClone(seedUsers),
    organizations: structuredClone(seedOrgs),
    audit: [],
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
    audit('Logged flight', `${e.aircraftId} · ${e.from}→${e.to} · ${e.blockHours}h / ${e.cycles}c`);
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
    logFlight, raiseDefect, closeDefect, createWorkOrder, moveWorkOrder,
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
