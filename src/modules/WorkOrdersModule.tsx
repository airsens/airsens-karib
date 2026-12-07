import React, { useState } from 'react';
import { Wrench, Plus, Clock, User, MapPin, X, Check, Download } from 'lucide-react';
import { PageHeader, StatusBadge } from '../components/ui';
import { Drawer, Fact } from '../components/Drawer';
import { InfoTip } from '../components/InfoTip';
import { useStore } from '../context/store';
import { useToast } from '../components/Toast';
import { downloadCsv, printPdf } from '../lib/exports';
import type { WorkOrder } from '../data/types';

const COLS: { key: WorkOrder['state']; label: string; color: string }[] = [
  { key: 'backlog', label: 'Backlog', color: 'var(--text-faint)' },
  { key: 'planned', label: 'Planned', color: 'var(--blue)' },
  { key: 'in-progress', label: 'In Progress', color: 'var(--cyan)' },
  { key: 'qa', label: 'QA / Sign-off', color: 'var(--amber)' },
  { key: 'closed', label: 'Closed', color: 'var(--green)' },
];

export const WorkOrdersModule: React.FC = () => {
  const { workOrders, aircraft, moveWorkOrder, can } = useStore();
  const toast = useToast();
  const aircraftById = (id: string) => aircraft.find(a => a.id === id);
  const [drag, setDrag] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const canWrite = can('work-orders', 'write');

  const exportWoCsv = () => {
    const open = workOrders.filter(w => w.state !== 'closed');
    const rows: (string | number)[][] = [
      ['AirSENS Work Orders Export', new Date().toISOString().slice(0, 10)],
      ['Karib Aerospace Ltd'],
      [],
      ['WO Number', 'Title', 'Aircraft', 'Type', 'Priority', 'State', 'Assignee', 'Zone', 'Est. Hrs', 'Actual Hrs', 'Tasks Done', 'Tasks Total', 'Due Date'],
      ...open.map(w => [
        w.wo, w.title, aircraftById(w.aircraftId)?.registration ?? w.aircraftId,
        w.type, w.priority, w.state, w.assignee, w.zone,
        w.manHoursEst, w.manHoursActual, w.tasksDone, w.tasks, w.dueDate,
      ]),
    ];
    downloadCsv(rows, 'airsens-work-orders');
    toast.push(`${open.length} open work orders exported as CSV.`, 'success');
  };

  const exportWoPdf = () => {
    const open = workOrders.filter(w => w.state !== 'closed');
    printPdf('Work Orders', [{
      heading: `Open Work Orders (${open.length})`,
      html: `<table><thead><tr>
        <th>WO No.</th><th>Title</th><th>Aircraft</th><th>Priority</th><th>State</th><th>Assignee</th><th>Est. Hrs</th><th>Due</th>
      </tr></thead><tbody>
        ${open.map(w => `<tr>
          <td>${w.wo}</td><td>${w.title}</td>
          <td>${aircraftById(w.aircraftId)?.registration ?? w.aircraftId}</td>
          <td><span class="badge badge-${w.priority === 'aog' || w.priority === 'high' ? 'red' : w.priority === 'med' ? 'amber' : 'blue'}">${w.priority}</span></td>
          <td>${w.state}</td><td>${w.assignee}</td><td>${w.manHoursEst}h</td><td>${w.dueDate}</td>
        </tr>`).join('')}
      </tbody></table>`,
    }]);
  };

  return (
    <div>
      <PageHeader eyebrow="MRO · Execution" title="Work Orders"
        sub="Drag jobs across the board to update execution state." info="wo.page"
        actions={<>
          <button className="btn ghost" onClick={exportWoCsv}><Download size={15} /> CSV</button>
          <button className="btn ghost" onClick={exportWoPdf}><Download size={15} /> PDF</button>
          <button className="btn primary" disabled={!canWrite} title={canWrite ? '' : 'You lack write access to Work Orders'} onClick={() => setCreating(true)}><Plus size={15} /> New Work Order</button>
        </>} />

      <div className="row gap-8 muted" style={{ fontSize: 12, marginBottom: 10 }}>How to read a job card<InfoTip k="wo.card" size={13} /></div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${COLS.length}, 1fr)`, gap: 14, alignItems: 'start' }}>
        {COLS.map(col => {
          const items = workOrders.filter(w => w.state === col.key);
          return (
            <div key={col.key}
              onDragOver={e => e.preventDefault()}
              onDrop={() => { if (drag && canWrite) moveWorkOrder(drag, col.key); setDrag(null); }}
              style={{ background: 'var(--bg-deep)', border: `1px solid ${drag ? 'var(--line-bright)' : 'var(--line)'}`, borderRadius: 'var(--radius)', minHeight: 200, transition: 'border-color .12s' }}>
              <div className="row between" style={{ padding: '12px 14px', borderBottom: '1px solid var(--line)' }}>
                <span className="row gap-8" style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-hi)' }}>
                  <span style={{ width: 8, height: 8, borderRadius: 3, background: col.color }} />{col.label}<InfoTip k={`wo.col.${col.key}`} size={12} />
                </span>
                <span className="badge muted" style={{ fontSize: 9 }}>{items.length}</span>
              </div>
              <div className="col gap-8" style={{ padding: 10 }}>
                {items.map(w => {
                  const ac = aircraftById(w.aircraftId);
                  const pct = w.tasks ? Math.round((w.tasksDone / w.tasks) * 100) : 0;
                  return (
                    <div key={w.id} draggable={canWrite}
                      onDragStart={() => setDrag(w.id)}
                      onClick={() => setSelected(w.id)}
                      className="panel" style={{ padding: 12, cursor: 'pointer', background: 'var(--bg-panel-2)' }}>
                      <div className="row between" style={{ marginBottom: 8 }}>
                        <span className="num tcyan" style={{ fontSize: 11.5, fontWeight: 600 }}>{w.wo}</span>
                        <span className={`badge ${w.priority === 'aog' ? 'aog' : w.priority === 'high' ? 'crit' : w.priority === 'med' ? 'warn' : 'muted'}`} style={{ fontSize: 8.5 }}>{w.priority}</span>
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text-hi)', fontWeight: 500, marginBottom: 8, lineHeight: 1.35 }}>{w.title}</div>
                      <div className="num muted" style={{ fontSize: 11, marginBottom: 10 }}>{ac?.registration} · {ac?.model}</div>
                      <div style={{ height: 5, background: 'var(--bg-deep)', borderRadius: 100, marginBottom: 8 }}>
                        <div style={{ height: '100%', width: `${pct}%`, background: col.color, borderRadius: 100 }} />
                      </div>
                      <div className="row between muted" style={{ fontSize: 10.5 }}>
                        <span className="row gap-8" style={{ gap: 5 }}><User size={11} />{w.assignee}</span>
                        <span className="row gap-8" style={{ gap: 5 }}><MapPin size={11} />{w.zone}</span>
                      </div>
                      <div className="row between muted" style={{ fontSize: 10.5, marginTop: 5 }}>
                        <span className="row gap-8" style={{ gap: 5 }}><Clock size={11} />{w.manHoursActual}/{w.manHoursEst}h</span>
                        <span>{w.tasksDone}/{w.tasks} tasks</span>
                      </div>
                    </div>
                  );
                })}
                {items.length === 0 && <div className="muted" style={{ fontSize: 11, textAlign: 'center', padding: '14px 0', fontStyle: 'italic' }}>Empty</div>}
              </div>
            </div>
          );
        })}
      </div>

      {creating && <NewWorkOrderDrawer onClose={() => setCreating(false)} />}
      {selected && <WorkOrderDetailDrawer id={selected} onClose={() => setSelected(null)} />}
    </div>
  );
};

const TYPE_LABEL: Record<WorkOrder['type'], string> = { scheduled: 'Scheduled', unscheduled: 'Unscheduled', 'ad-sb': 'AD / SB', mod: 'Modification' };

const WorkOrderDetailDrawer: React.FC<{ id: string; onClose: () => void }> = ({ id, onClose }) => {
  const { workOrders, aircraft, defects, moveWorkOrder, updateWorkOrder, can } = useStore();
  const toast = useToast();
  const w = workOrders.find(x => x.id === id);
  const [hours, setHours] = useState('1');
  const [assignee, setAssignee] = useState(w?.assignee ?? '');
  if (!w) return null;
  const canWrite = can('work-orders', 'write');
  const ac = aircraft.find(a => a.id === w.aircraftId);
  const idx = COLS.findIndex(c => c.key === w.state);
  const col = COLS[idx];
  const prev = idx > 0 ? COLS[idx - 1] : null;
  const next = idx < COLS.length - 1 ? COLS[idx + 1] : null;
  const pct = w.tasks ? Math.round((w.tasksDone / w.tasks) * 100) : 0;
  const hrsPct = w.manHoursEst ? Math.round((w.manHoursActual / w.manHoursEst) * 100) : 0;
  const daysLeft = Math.ceil((new Date(w.dueDate).getTime() - Date.now()) / 864e5);
  const late = w.state !== 'closed' && daysLeft < 0;
  const acDefects = defects.filter(d => d.aircraftId === w.aircraftId && d.status !== 'closed').slice(0, 4);
  const source = w.id.startsWith('WO-AUTO') ? 'Created automatically when a maintenance countdown on this aircraft dropped below 15% remaining.'
    : w.title.startsWith('[INSP]') ? 'Created from Schedule Inspection on the Ageing Aircraft page.' : null;
  return (
    <Drawer title={w.wo} subtitle={w.title} icon={<Wrench size={20} className="tcyan" />} info="wo.detail" onClose={onClose} width={520}>
      <div className="row gap-8" style={{ marginBottom: 18, flexWrap: 'wrap' }}>
        <span className="badge" style={{ color: col.color, borderColor: col.color, background: 'transparent' }}>{col.label}</span>
        <span className={`badge ${w.priority === 'aog' ? 'aog' : w.priority === 'high' ? 'crit' : w.priority === 'med' ? 'warn' : 'muted'}`}>{w.priority}</span>
        {late && <span className="badge crit">Overdue by {Math.abs(daysLeft)} day{Math.abs(daysLeft) === 1 ? '' : 's'}</span>}
      </div>
      {source && <div className="muted" style={{ fontSize: 12.5, marginBottom: 16, lineHeight: 1.6 }}>{source}</div>}
      <div className="grid-2col" style={{ gap: 16, marginBottom: 20 }}>
        <Fact label="Aircraft"><span className="num">{ac?.registration ?? w.aircraftId}</span><div className="muted" style={{ fontSize: 12 }}>{ac ? `${ac.model} ${ac.variant} · ${ac.base}` : ''}</div></Fact>
        <Fact label="Aircraft status">{ac ? <StatusBadge status={ac.status} /> : '—'}</Fact>
        <Fact label="Type">{TYPE_LABEL[w.type]}</Fact>
        <Fact label="Zone">{w.zone}</Fact>
        <Fact label="Opened"><span className="num">{w.openedDate}</span></Fact>
        <Fact label="Due"><span className="num">{w.dueDate}</span><div className="muted" style={{ fontSize: 12 }}>{w.state === 'closed' ? 'Closed' : daysLeft < 0 ? `${Math.abs(daysLeft)} days past due` : daysLeft === 0 ? 'Due today' : `${daysLeft} days left`}</div></Fact>
      </div>

      <div className="eyebrow" style={{ marginBottom: 8 }}>Progress</div>
      <div className="row between" style={{ fontSize: 12.5, marginBottom: 6 }}><span>Tasks</span><span className="num hi">{w.tasksDone} / {w.tasks} ({pct}%)</span></div>
      <div style={{ height: 6, background: 'var(--bg-deep)', borderRadius: 100, marginBottom: 12 }}><div style={{ height: '100%', width: `${pct}%`, background: col.color, borderRadius: 100 }} /></div>
      <div className="row between" style={{ fontSize: 12.5, marginBottom: 6 }}><span>Man-hours</span><span className="num hi" style={{ color: hrsPct > 100 ? 'var(--amber)' : undefined }}>{w.manHoursActual} / {w.manHoursEst} h ({hrsPct}%)</span></div>
      <div style={{ height: 6, background: 'var(--bg-deep)', borderRadius: 100, marginBottom: 14 }}><div style={{ height: '100%', width: `${Math.min(100, hrsPct)}%`, background: hrsPct > 100 ? 'var(--amber)' : 'var(--cyan)', borderRadius: 100 }} /></div>
      {canWrite && w.state !== 'closed' && (
        <div className="row gap-8" style={{ marginBottom: 20, flexWrap: 'wrap' }}>
          <button className="btn ghost sm" disabled={w.tasksDone >= w.tasks} onClick={() => updateWorkOrder(w.id, { tasksDone: w.tasksDone + 1 })}><Check size={13} /> Task done</button>
          <button className="btn ghost sm" disabled={w.tasksDone <= 0} onClick={() => updateWorkOrder(w.id, { tasksDone: w.tasksDone - 1 })}>Undo task</button>
          <input className="input num" style={{ width: 70 }} type="number" min="0" step="0.5" value={hours} onChange={e => setHours(e.target.value)} />
          <button className="btn ghost sm" onClick={() => { const h = parseFloat(hours); if (h > 0) { updateWorkOrder(w.id, { manHoursActual: w.manHoursActual + h }); toast.push(`${h} h logged.`, 'success'); } }}><Clock size={13} /> Log hours</button>
        </div>
      )}

      <div className="eyebrow" style={{ marginBottom: 8 }}>Assigned to</div>
      {canWrite
        ? <div className="row gap-8" style={{ marginBottom: 20 }}>
            <input className="input" style={{ flex: 1 }} value={assignee} onChange={e => setAssignee(e.target.value)} placeholder="Engineer name" />
            <button className="btn ghost" disabled={assignee.trim() === w.assignee} onClick={() => { updateWorkOrder(w.id, { assignee: assignee.trim() || 'Unassigned' }); toast.push('Assignee updated.', 'success'); }}>Save</button>
          </div>
        : <div className="hi" style={{ marginBottom: 20, fontSize: 13.5 }}>{w.assignee}</div>}

      {acDefects.length > 0 && <>
        <div className="eyebrow" style={{ marginBottom: 8 }}>Open defects on {ac?.registration}</div>
        <div style={{ marginBottom: 20 }}>
          {acDefects.map(d => (
            <div key={d.id} className="row between" style={{ padding: '8px 0', borderBottom: '1px solid var(--line)', fontSize: 12.5 }}>
              <span>{d.description}</span>
              <span className="num muted">ATA {d.ata}{d.melCategory ? ` · Cat ${d.melCategory}` : ''}</span>
            </div>
          ))}
        </div>
      </>}

      {canWrite && (
        <div className="row gap-8">
          {prev && <button className="btn ghost" style={{ flex: 1, justifyContent: 'center' }} onClick={() => { moveWorkOrder(w.id, prev.key); toast.push(`Moved to ${prev.label}.`, 'success'); }}>← {prev.label}</button>}
          {next && <button className="btn primary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => { moveWorkOrder(w.id, next.key); toast.push(`Moved to ${next.label}.`, 'success'); }}>{next.label} →</button>}
        </div>
      )}
    </Drawer>
  );
};

const NewWorkOrderDrawer: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { aircraft, createWorkOrder } = useStore();
  const toast = useToast();
  const [aircraftId, setAircraftId] = useState(() => aircraft[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [type, setType] = useState<WorkOrder['type']>('scheduled');
  const [priority, setPriority] = useState<WorkOrder['priority']>('med');
  const [manHoursEst, setManHoursEst] = useState('8');
  const [assignee, setAssignee] = useState('');
  const [zone, setZone] = useState('');
  const [dueDate, setDueDate] = useState(() => { const d = new Date(); d.setDate(d.getDate() + 14); return d.toISOString().slice(0, 10); });

  const save = () => {
    if (!title.trim()) { alert('Please enter a work order title.'); return; }
    createWorkOrder({ aircraftId, title: title.trim(), type, priority, manHoursEst: parseFloat(manHoursEst) || 0, assignee, zone, dueDate });
    toast.push('Work order created in Backlog.', 'success');
    onClose();
  };

  return (
    <>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.6)', zIndex: 50, backdropFilter: 'blur(3px)' }} />
      <div className="fade-up" style={{ position: 'fixed', top: 0, right: 0, height: '100vh', width: 'min(480px,94vw)', background: 'var(--bg-panel)', borderLeft: '1px solid var(--line-bright)', zIndex: 51, overflowY: 'auto', boxShadow: '-20px 0 60px rgba(0,0,0,.6)' }}>
        <div className="row between" style={{ padding: '18px 22px', borderBottom: '1px solid var(--line)' }}>
          <div className="row gap-12">
            <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--bg-elevated)', display: 'grid', placeItems: 'center' }}><Wrench size={20} className="tcyan" /></div>
            <div><div className="hi" style={{ fontSize: 17, fontWeight: 700 }}>New Work Order<InfoTip k="wo.new" size={14} /></div><div className="muted" style={{ fontSize: 12.5 }}>Opens in Backlog</div></div>
          </div>
          <button className="btn ghost sm" onClick={onClose} style={{ padding: 8 }}><X size={16} /></button>
        </div>
        <div style={{ padding: 22 }}>
          <Field label="Aircraft" info="wo.new.aircraft">
            <select className="select" value={aircraftId} onChange={e => setAircraftId(e.target.value)}>
              {aircraft.map(a => <option key={a.id} value={a.id}>{a.registration} — {a.model} {a.variant}</option>)}
            </select>
          </Field>
          <Field label="Title" info="wo.new.title"><input className="input" placeholder="e.g. Replace No.2 hydraulic pump" value={title} onChange={e => setTitle(e.target.value)} /></Field>
          <div className="grid-2col" style={{ gap: 12 }}>
            <Field label="Type" info="wo.new.type">
              <select className="select" value={type} onChange={e => setType(e.target.value as WorkOrder['type'])}>
                <option value="scheduled">Scheduled</option><option value="unscheduled">Unscheduled</option>
                <option value="ad-sb">AD / SB</option><option value="mod">Modification</option>
              </select>
            </Field>
            <Field label="Priority" info="wo.new.priority">
              <select className="select" value={priority} onChange={e => setPriority(e.target.value as WorkOrder['priority'])}>
                <option value="low">Low</option><option value="med">Medium</option>
                <option value="high">High</option><option value="aog">AOG</option>
              </select>
            </Field>
            <Field label="Est. Man-Hours" info="wo.new.hours"><input className="input num" type="number" value={manHoursEst} onChange={e => setManHoursEst(e.target.value)} /></Field>
            <Field label="Due Date" info="wo.new.due"><input className="input" type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} /></Field>
            <Field label="Assignee" info="wo.new.assignee"><input className="input" placeholder="Engineer name" value={assignee} onChange={e => setAssignee(e.target.value)} /></Field>
            <Field label="Zone" info="wo.new.zone"><input className="input" placeholder="e.g. ENG-2" value={zone} onChange={e => setZone(e.target.value)} /></Field>
          </div>
          <button className="btn primary" style={{ width: '100%', justifyContent: 'center', marginTop: 18, padding: 12 }} onClick={save}><Check size={16} /> Create Work Order</button>
        </div>
      </div>
    </>
  );
};

const Field: React.FC<{ label: string; children: React.ReactNode; info?: string }> = ({ label, children, info }) => (
  <div style={{ marginBottom: 14 }}>
    <div className="eyebrow" style={{ marginBottom: 8, display: 'flex', alignItems: 'center' }}>{label}{info && <InfoTip k={info} size={12} />}</div>
    {children}
  </div>
);
