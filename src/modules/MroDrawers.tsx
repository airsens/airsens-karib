import React, { useState } from 'react';
import { Package, Wrench, FileText, Check, Plus, X, ClipboardCheck, Boxes, GitCompare, FileWarning } from 'lucide-react';
import { Drawer, Field, Fact, ErrorLine } from '../components/Drawer';
import { StatusBadge } from '../components/ui';
import { useStore } from '../context/store';
import { useToast } from '../components/Toast';
import type { Resource, Invoice, InvoiceLine, Status, ADSB } from '../data/types';

const today = () => new Date().toISOString().slice(0, 10);
const addDays = (iso: string, n: number) => { const d = new Date(iso); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

export const money = (cur: string, n: number) => n.toLocaleString('en-US', { style: 'currency', currency: cur });

/** Work out a tool's status from its calibration date (no typed status). */
export const resourceStatus = (r: Resource): { status: Status; label: string; days: number | null } => {
  if (r.type === 'Manual' || !r.calDue) return { status: 'airworthy', label: 'Serviceable', days: null };
  const days = Math.ceil((new Date(r.calDue).getTime() - Date.now()) / 864e5);
  if (days < 0) return { status: 'overdue', label: 'Out of Cal', days };
  if (days <= 30) return { status: 'due-soon', label: 'Cal Due', days };
  return { status: 'airworthy', label: 'Serviceable', days };
};

/* ================= ADD PART ================= */
export const AddPartDrawer: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { addPart } = useStore();
  const toast = useToast();
  const [pn, setPn] = useState(''); const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Consumable'); const [location, setLocation] = useState('');
  const [qty, setQty] = useState('0'); const [minQty, setMinQty] = useState('1');
  const [unitCost, setUnitCost] = useState('0'); const [shelf, setShelf] = useState('');
  const [err, setErr] = useState('');
  const save = () => {
    if (!pn.trim()) return setErr('Enter the part number.');
    if (!description.trim()) return setErr('Enter a description.');
    const q = parseInt(qty, 10), m = parseInt(minQty, 10), c = parseFloat(unitCost);
    if (isNaN(q) || q < 0) return setErr('Quantity must be 0 or more.');
    if (isNaN(m) || m < 0) return setErr('Minimum quantity must be 0 or more.');
    if (isNaN(c) || c < 0) return setErr('Unit cost must be 0 or more.');
    const r = addPart({ pn, description: description.trim(), category, location: location.trim() || '—', qty: q, minQty: m, unitCost: c, shelfLifeDate: shelf || null });
    if (!r.ok) return setErr(r.error ?? 'Could not add the part.');
    toast.push(`Part ${pn.trim()} added to Inventory.`, 'success');
    onClose();
  };
  return (
    <Drawer title="Add Part" subtitle="New line in Inventory" icon={<Package size={20} className="tcyan" />} info="form.part" onClose={onClose}>
      <Field label="Part number" info="form.part.pn"><input className="input num" placeholder="e.g. 12-34567" value={pn} onChange={e => setPn(e.target.value)} /></Field>
      <Field label="Description" info="form.part.desc"><input className="input" placeholder="e.g. Hydraulic filter element" value={description} onChange={e => setDescription(e.target.value)} /></Field>
      <div className="grid-2col" style={{ gap: 12 }}>
        <Field label="Category" info="form.part.cat">
          <select className="select" value={category} onChange={e => setCategory(e.target.value)}>
            {['Consumable', 'Rotable', 'Tooling', 'Chemical'].map(c => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Location" info="form.part.loc"><input className="input" placeholder="e.g. B-3-21" value={location} onChange={e => setLocation(e.target.value)} /></Field>
        <Field label="Quantity on hand" info="form.part.qty"><input className="input num" type="number" min="0" value={qty} onChange={e => setQty(e.target.value)} /></Field>
        <Field label="Minimum quantity" info="form.part.min"><input className="input num" type="number" min="0" value={minQty} onChange={e => setMinQty(e.target.value)} /></Field>
        <Field label="Unit cost (USD)" info="form.part.cost"><input className="input num" type="number" min="0" step="0.01" value={unitCost} onChange={e => setUnitCost(e.target.value)} /></Field>
        <Field label="Shelf life ends (optional)" info="form.part.shelf"><input className="input" type="date" value={shelf} onChange={e => setShelf(e.target.value)} /></Field>
      </div>
      <ErrorLine msg={err} />
      <button className="btn primary" style={{ width: '100%', justifyContent: 'center', padding: 12 }} onClick={save}><Check size={16} /> Add Part</button>
    </Drawer>
  );
};

/* ================= ADD RESOURCE ================= */
export const AddResourceDrawer: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { addResource } = useStore();
  const toast = useToast();
  const [type, setType] = useState<Resource['type']>('Tool');
  const [name, setName] = useState(''); const [serial, setSerial] = useState('');
  const [location, setLocation] = useState(''); const [revision, setRevision] = useState('');
  const [interval, setIntervalDays] = useState('365'); const [lastCal, setLastCal] = useState(today());
  const [notes, setNotes] = useState(''); const [err, setErr] = useState('');
  const isManual = type === 'Manual';
  const nextDue = !isManual && lastCal && parseInt(interval, 10) > 0 ? addDays(lastCal, parseInt(interval, 10)) : null;
  const save = () => {
    if (!name.trim()) return setErr('Enter a name.');
    if (!isManual) {
      if (!lastCal) return setErr('Enter the date it was last calibrated.');
      if (!(parseInt(interval, 10) > 0)) return setErr('Calibration interval must be more than 0 days.');
    }
    const id = addResource({
      name: name.trim(), type, serial: serial.trim(), location: location.trim() || '—',
      calDue: nextDue, calIntervalDays: isManual ? 0 : parseInt(interval, 10), lastCalDate: isManual ? null : lastCal,
      revision: isManual ? revision.trim() : '', notes: notes.trim(),
    });
    toast.push(`${id} added to Tools & Manuals.`, 'success');
    onClose();
  };
  return (
    <Drawer title="Add Resource" subtitle="A tool, ground equipment or manual" icon={<Wrench size={20} className="tcyan" />} info="form.res" onClose={onClose}>
      <Field label="Type" info="form.res.type">
        <select className="select" value={type} onChange={e => setType(e.target.value as Resource['type'])}>
          <option value="Tool">Tool</option><option value="GSE">GSE (ground support equipment)</option><option value="Manual">Manual</option>
        </select>
      </Field>
      <Field label="Name" info="form.res.name"><input className="input" placeholder={isManual ? 'e.g. SRM Rev 12 — B737' : 'e.g. Torque wrench 1/2"'} value={name} onChange={e => setName(e.target.value)} /></Field>
      <div className="grid-2col" style={{ gap: 12 }}>
        {isManual
          ? <Field label="Revision" info="form.res.rev"><input className="input" placeholder="e.g. Rev 12" value={revision} onChange={e => setRevision(e.target.value)} /></Field>
          : <Field label="Serial number" info="form.res.serial"><input className="input num" value={serial} onChange={e => setSerial(e.target.value)} /></Field>}
        <Field label="Location" info="form.res.loc"><input className="input" placeholder={isManual ? 'e.g. Technical library' : 'e.g. Tool crib A'} value={location} onChange={e => setLocation(e.target.value)} /></Field>
        {!isManual && <>
          <Field label="Last calibrated" info="form.res.last"><input className="input" type="date" value={lastCal} onChange={e => setLastCal(e.target.value)} /></Field>
          <Field label="Calibrate every (days)" info="form.res.interval"><input className="input num" type="number" min="1" value={interval} onChange={e => setIntervalDays(e.target.value)} /></Field>
        </>}
      </div>
      {!isManual && <div className="muted" style={{ fontSize: 12.5, marginBottom: 14 }}>Next calibration due: <span className="hi num">{nextDue ?? '—'}</span></div>}
      <Field label="Notes (optional)" info="form.res.notes"><textarea className="input" rows={3} value={notes} onChange={e => setNotes(e.target.value)} /></Field>
      <ErrorLine msg={err} />
      <button className="btn primary" style={{ width: '100%', justifyContent: 'center', padding: 12 }} onClick={save}><Check size={16} /> Add Resource</button>
    </Drawer>
  );
};

/* ================= RESOURCE DETAIL ================= */
export const ResourceDetailDrawer: React.FC<{ id: string; onClose: () => void }> = ({ id, onClose }) => {
  const { resources, updateResource, can } = useStore();
  const toast = useToast();
  const r = resources.find(x => x.id === id);
  const [rev, setRev] = useState(r?.revision ?? '');
  if (!r) return null;
  const st = resourceStatus(r);
  const canWrite = can('tools-manuals', 'write');
  const recordCal = () => {
    const t = today();
    updateResource(r.id, { lastCalDate: t, calDue: addDays(t, r.calIntervalDays || 365) });
    toast.push(`${r.id} calibration recorded. Next due ${addDays(t, r.calIntervalDays || 365)}.`, 'success');
  };
  return (
    <Drawer title={r.name} subtitle={<span className="num">{r.id} · {r.type}</span>} icon={<FileText size={20} className="tcyan" />} info="form.res.detail" onClose={onClose}>
      <div style={{ marginBottom: 18 }}><StatusBadge status={st.status} label={st.label} /></div>
      {st.days !== null && (
        <div className="panel panel-pad" style={{ marginBottom: 18, borderLeft: `3px solid ${st.status === 'overdue' ? 'var(--red)' : st.status === 'due-soon' ? 'var(--amber)' : 'var(--green)'}` }}>
          <div className="hi" style={{ fontSize: 14, fontWeight: 600 }}>
            {st.days < 0 ? `Calibration expired ${Math.abs(st.days)} day${Math.abs(st.days) === 1 ? '' : 's'} ago` : st.days === 0 ? 'Calibration due today' : `Calibration due in ${st.days} day${st.days === 1 ? '' : 's'}`}
          </div>
          {st.status === 'overdue' && <div className="muted" style={{ fontSize: 12.5, marginTop: 4 }}>Do not use this item until it is calibrated.</div>}
        </div>
      )}
      <div className="grid-2col" style={{ gap: 16, marginBottom: 18 }}>
        <Fact label="ID"><span className="num">{r.id}</span></Fact>
        <Fact label="Type">{r.type}</Fact>
        {r.type !== 'Manual' && <Fact label="Serial number"><span className="num">{r.serial || '—'}</span></Fact>}
        {r.type === 'Manual' && <Fact label="Revision">{r.revision || '—'}</Fact>}
        <Fact label="Location">{r.location}</Fact>
        {r.type !== 'Manual' && <>
          <Fact label="Last calibrated"><span className="num">{r.lastCalDate ?? '—'}</span></Fact>
          <Fact label="Next due"><span className="num">{r.calDue ?? '—'}</span></Fact>
          <Fact label="Calibrated every">{r.calIntervalDays} days</Fact>
        </>}
        <Fact label="Added">{r.addedDate} by {r.addedBy}</Fact>
      </div>
      {r.notes && <div style={{ marginBottom: 18 }}><div className="eyebrow" style={{ marginBottom: 6 }}>Notes</div><div className="muted" style={{ fontSize: 13, lineHeight: 1.6 }}>{r.notes}</div></div>}
      {canWrite && r.type !== 'Manual' && (
        <button className="btn primary" style={{ width: '100%', justifyContent: 'center', padding: 12 }} onClick={recordCal}><ClipboardCheck size={16} /> Record calibration done today</button>
      )}
      {canWrite && r.type === 'Manual' && (
        <div className="row gap-8">
          <input className="input" style={{ flex: 1 }} value={rev} onChange={e => setRev(e.target.value)} placeholder="New revision" />
          <button className="btn primary" onClick={() => { updateResource(r.id, { revision: rev.trim() }); toast.push('Revision updated.', 'success'); }}>Save revision</button>
        </div>
      )}
    </Drawer>
  );
};

/* ================= NEW QUOTATION ================= */
export const NewQuotationDrawer: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { invoices, addInvoice } = useStore();
  const toast = useToast();
  const [client, setClient] = useState(''); const [cur, setCur] = useState<Invoice['cur']>('USD');
  const [date, setDate] = useState(today()); const [valid, setValid] = useState(addDays(today(), 30));
  const [lines, setLines] = useState<{ description: string; qty: string; unitPrice: string }[]>([{ description: '', qty: '1', unitPrice: '' }]);
  const [notes, setNotes] = useState(''); const [err, setErr] = useState('');
  const parsed: InvoiceLine[] = lines.map(l => ({ description: l.description.trim(), qty: parseFloat(l.qty) || 0, unitPrice: parseFloat(l.unitPrice) || 0 }));
  const total = parsed.reduce((s, l) => s + l.qty * l.unitPrice, 0);
  const setLine = (i: number, patch: Partial<{ description: string; qty: string; unitPrice: string }>) => setLines(ls => ls.map((l, k) => k === i ? { ...l, ...patch } : l));
  const clients = Array.from(new Set(invoices.map(i => i.client)));
  const save = () => {
    if (!client.trim()) return setErr('Enter the client name.');
    const good = parsed.filter(l => l.description && l.qty > 0 && l.unitPrice >= 0);
    if (good.length === 0) return setErr('Add at least one line with a description, quantity and price.');
    if (good.length !== parsed.filter(l => l.description || l.unitPrice).length) return setErr('Each line needs a description and a quantity above 0.');
    const no = addInvoice({ client: client.trim(), status: 'quote', cur, date, validUntil: valid || null, lines: good, notes: notes.trim() });
    toast.push(`Quotation ${no} created.`, 'success');
    onClose();
  };
  return (
    <Drawer title="New Quotation" subtitle="Saved as a Quote until it is accepted" icon={<FileText size={20} className="tcyan" />} info="form.quo" onClose={onClose} width={560}>
      <div className="grid-2col" style={{ gap: 12 }}>
        <Field label="Client" info="form.quo.client">
          <input className="input" list="quo-clients" placeholder="Company name" value={client} onChange={e => setClient(e.target.value)} />
          <datalist id="quo-clients">{clients.map(c => <option key={c} value={c} />)}</datalist>
        </Field>
        <Field label="Currency" info="form.quo.cur">
          <select className="select" value={cur} onChange={e => setCur(e.target.value as Invoice['cur'])}><option>USD</option><option>EUR</option><option>GBP</option></select>
        </Field>
        <Field label="Date" info="form.quo.date"><input className="input" type="date" value={date} onChange={e => setDate(e.target.value)} /></Field>
        <Field label="Valid until" info="form.quo.valid"><input className="input" type="date" value={valid} onChange={e => setValid(e.target.value)} /></Field>
      </div>
      <div className="eyebrow" style={{ margin: '4px 0 8px', display: 'flex', alignItems: 'center' }}>Line items</div>
      {lines.map((l, i) => (
        <div key={i} className="row gap-8" style={{ marginBottom: 8, alignItems: 'center' }}>
          <input className="input" style={{ flex: 3 }} placeholder="Description" value={l.description} onChange={e => setLine(i, { description: e.target.value })} />
          <input className="input num" style={{ flex: 1, minWidth: 54 }} type="number" min="0" placeholder="Qty" value={l.qty} onChange={e => setLine(i, { qty: e.target.value })} />
          <input className="input num" style={{ flex: 1.4, minWidth: 80 }} type="number" min="0" step="0.01" placeholder="Unit price" value={l.unitPrice} onChange={e => setLine(i, { unitPrice: e.target.value })} />
          <button className="btn ghost sm" style={{ padding: 8 }} disabled={lines.length === 1} onClick={() => setLines(ls => ls.filter((_, k) => k !== i))} aria-label="Remove line"><X size={14} /></button>
        </div>
      ))}
      <button className="btn ghost sm" onClick={() => setLines(ls => [...ls, { description: '', qty: '1', unitPrice: '' }])}><Plus size={13} /> Add line</button>
      <div className="row between" style={{ margin: '16px 0', padding: '12px 14px', background: 'var(--bg-deep)', borderRadius: 8 }}>
        <span className="eyebrow">Total</span><span className="num hi" style={{ fontSize: 18, fontWeight: 700 }}>{money(cur, total)}</span>
      </div>
      <Field label="Notes (optional)" info="form.quo.notes"><textarea className="input" rows={3} value={notes} onChange={e => setNotes(e.target.value)} /></Field>
      <ErrorLine msg={err} />
      <button className="btn primary" style={{ width: '100%', justifyContent: 'center', padding: 12 }} onClick={save}><Check size={16} /> Create Quotation</button>
    </Drawer>
  );
};

/* ================= INVOICE / QUOTATION DETAIL ================= */
export const invoiceBadge = (s: Invoice['status']) => s === 'paid' ? 'ok' : s === 'overdue' ? 'crit' : s === 'quote' ? 'info' : 'warn';

export const InvoiceDetailDrawer: React.FC<{ id: string; onClose: () => void }> = ({ id, onClose }) => {
  const { invoices, updateInvoice, can } = useStore();
  const toast = useToast();
  const inv = invoices.find(x => x.id === id);
  if (!inv) return null;
  const canWrite = can('sales', 'write');
  const isQuote = inv.status === 'quote';
  const act = (patch: Partial<Invoice>, msg: string) => { updateInvoice(inv.id, patch); toast.push(msg, 'success'); };
  return (
    <Drawer title={inv.no} subtitle={inv.client} icon={<FileText size={20} className="tcyan" />} info="form.inv.detail" onClose={onClose} width={560}>
      <div className="row between" style={{ marginBottom: 18 }}>
        <span className={`badge ${invoiceBadge(inv.status)}`} style={{ textTransform: 'capitalize' }}>{inv.status}</span>
        <span className="num hi" style={{ fontSize: 22, fontWeight: 700 }}>{money(inv.cur, inv.amount)}</span>
      </div>
      <div className="grid-2col" style={{ gap: 16, marginBottom: 18 }}>
        <Fact label="Client">{inv.client}</Fact>
        <Fact label="Currency">{inv.cur}</Fact>
        <Fact label="Issued"><span className="num">{inv.date}</span></Fact>
        <Fact label={isQuote ? 'Valid until' : 'Payment due'}><span className="num">{inv.validUntil ?? '—'}</span></Fact>
        <Fact label="Created by">{inv.createdBy}</Fact>
      </div>
      <div className="eyebrow" style={{ marginBottom: 8 }}>Line items</div>
      <table className="tbl" style={{ marginBottom: 14 }}>
        <thead><tr><th>Description</th><th>Qty</th><th>Unit price</th><th>Line total</th></tr></thead>
        <tbody>
          {inv.lines.map((l, i) => (
            <tr key={i}><td>{l.description}</td><td className="num">{l.qty}</td><td className="num">{money(inv.cur, l.unitPrice)}</td><td className="num hi">{money(inv.cur, l.qty * l.unitPrice)}</td></tr>
          ))}
        </tbody>
      </table>
      {inv.notes && <div style={{ marginBottom: 18 }}><div className="eyebrow" style={{ marginBottom: 6 }}>Notes</div><div className="muted" style={{ fontSize: 13, lineHeight: 1.6 }}>{inv.notes}</div></div>}
      {canWrite && inv.status !== 'paid' && (
        <div className="col gap-8">
          {isQuote && <button className="btn primary" style={{ justifyContent: 'center', padding: 12 }} onClick={() => act({ status: 'sent' }, 'Quotation accepted and converted to an invoice.')}><Check size={16} /> Accepted: convert to invoice</button>}
          {inv.status === 'sent' && <button className="btn ghost" style={{ justifyContent: 'center', padding: 12 }} onClick={() => act({ status: 'overdue' }, 'Marked overdue.')}>Mark overdue</button>}
          {!isQuote && <button className="btn primary" style={{ justifyContent: 'center', padding: 12 }} onClick={() => act({ status: 'paid' }, 'Marked as paid.')}><Check size={16} /> Mark as paid</button>}
        </div>
      )}
    </Drawer>
  );
};


/* ================= INSTALL COMPONENT ================= */
export const InstallComponentDrawer: React.FC<{ aircraftId: string; onClose: () => void }> = ({ aircraftId, onClose }) => {
  const { aircraft, components, installComponent } = useStore();
  const toast = useToast();
  const [acId, setAcId] = useState(aircraftId);
  const [name, setName] = useState(''); const [pn, setPn] = useState(''); const [sn, setSn] = useState('');
  const [category, setCategory] = useState<'rotable' | 'fixed' | 'consumable'>('rotable');
  const [position, setPosition] = useState(''); const [parentId, setParentId] = useState('');
  const [limitKind, setLimitKind] = useState<'tbo' | 'life'>('tbo');
  const [limit, setLimit] = useState('');
  const [used, setUsed] = useState('0');
  const [err, setErr] = useState('');
  const parents = components.filter(c => c.aircraftId === acId && !c.parentId);
  const save = () => {
    if (!name.trim()) return setErr('Enter the component name.');
    if (!pn.trim()) return setErr('Enter the part number.');
    if (!sn.trim()) return setErr('Enter the serial number.');
    const lim = parseFloat(limit), u = parseFloat(used);
    if (isNaN(lim) || lim <= 0) return setErr(limitKind === 'life' ? 'Enter the life limit in hours.' : 'Enter the hours between overhauls.');
    if (isNaN(u) || u < 0) return setErr('Hours used must be 0 or more.');
    const r = installComponent({
      aircraftId: acId, name, pn, sn, category, position, parentId: parentId || null,
      tbo: limitKind === 'tbo' ? lim : 0, sinceOverhaul: limitKind === 'tbo' ? u : 0,
      lifeLimit: limitKind === 'life' ? lim : null, sinceNew: limitKind === 'life' ? u : 0,
    });
    if (!r.ok) return setErr(r.error ?? 'Could not install the component.');
    toast.push(`${name.trim()} installed.`, 'success');
    onClose();
  };
  return (
    <Drawer title="Install Component" subtitle="Fit a part to an aircraft" icon={<Boxes size={20} className="tcyan" />} info="form.comp" onClose={onClose}>
      <Field label="Aircraft" info="form.comp.aircraft">
        <select className="select" value={acId} onChange={e => { setAcId(e.target.value); setParentId(''); }}>
          {aircraft.map(a => <option key={a.id} value={a.id}>{a.registration} — {a.model} {a.variant}</option>)}
        </select>
      </Field>
      <Field label="Component name" info="form.comp.name"><input className="input" placeholder="e.g. Hydraulic Pump" value={name} onChange={e => setName(e.target.value)} /></Field>
      <div className="grid-2col" style={{ gap: 12 }}>
        <Field label="Part number" info="form.comp.pn"><input className="input num" placeholder="e.g. 466-9981-10" value={pn} onChange={e => setPn(e.target.value)} /></Field>
        <Field label="Serial number" info="form.comp.sn"><input className="input num" placeholder="e.g. SN590334" value={sn} onChange={e => setSn(e.target.value)} /></Field>
        <Field label="Position" info="form.comp.pos"><input className="input" placeholder="e.g. HYD-A or ENG-1" value={position} onChange={e => setPosition(e.target.value)} /></Field>
        <Field label="Category" info="form.comp.cat">
          <select className="select" value={category} onChange={e => setCategory(e.target.value as 'rotable' | 'fixed' | 'consumable')}>
            <option value="rotable">Rotable</option><option value="fixed">Fixed</option><option value="consumable">Consumable</option>
          </select>
        </Field>
      </div>
      <Field label="Fitted inside (optional)" info="form.comp.parent">
        <select className="select" value={parentId} onChange={e => setParentId(e.target.value)}>
          <option value="">Nothing. It is a main assembly</option>
          {parents.map(c => <option key={c.id} value={c.id}>{c.name} ({c.position})</option>)}
        </select>
      </Field>
      <div className="grid-2col" style={{ gap: 12 }}>
        <Field label="Life is measured by" info="form.comp.kind">
          <select className="select" value={limitKind} onChange={e => setLimitKind(e.target.value as 'tbo' | 'life')}>
            <option value="tbo">Overhaul interval (TBO)</option><option value="life">Hard life limit</option>
          </select>
        </Field>
        <Field label={limitKind === 'life' ? 'Life limit (hours)' : 'Hours between overhauls'} info="form.comp.limit"><input className="input num" type="number" min="1" value={limit} onChange={e => setLimit(e.target.value)} /></Field>
      </div>
      <Field label={limitKind === 'life' ? 'Hours used since new' : 'Hours used since last overhaul'} info="form.comp.used"><input className="input num" type="number" min="0" value={used} onChange={e => setUsed(e.target.value)} /></Field>
      <ErrorLine msg={err} />
      <button className="btn primary" style={{ width: '100%', justifyContent: 'center', padding: 12 }} onClick={save}><Check size={16} /> Install Component</button>
    </Drawer>
  );
};

/* ================= COMPONENT DETAIL ================= */
export const ComponentDetailDrawer: React.FC<{ id: string; onClose: () => void }> = ({ id, onClose }) => {
  const { components, aircraft, removeComponent, can } = useStore();
  const toast = useToast();
  const [confirm, setConfirm] = useState(false);
  const c = components.find(x => x.id === id);
  if (!c) return null;
  const ac = aircraft.find(a => a.id === c.aircraftId);
  const life = c.lifeLimit ?? c.tbo ?? 0;
  const used = c.lifeLimit ? c.sinceNew : c.sinceOverhaul;
  const left = life ? Math.max(0, life - used) : null;
  const kids = components.filter(x => x.parentId === c.id);
  const canEdit = can('components', 'edit');
  return (
    <Drawer title={c.name} subtitle={`${c.pn} · ${c.sn}`} icon={<Boxes size={20} className="tcyan" />} info="form.comp.detail" onClose={onClose}>
      <div className="grid-2col" style={{ gap: 16, marginBottom: 20 }}>
        <Fact label="Fitted to">{ac ? `${ac.registration} (${ac.model} ${ac.variant})` : 'Not fitted'}</Fact>
        <Fact label="Position">{c.position}</Fact>
        <Fact label="Category"><span style={{ textTransform: 'capitalize' }}>{c.category}</span></Fact>
        <Fact label="Status"><StatusBadge status={c.status} /></Fact>
        <Fact label={c.lifeLimit ? 'Hours since new' : 'Hours since overhaul'}>{used.toLocaleString()} h</Fact>
        <Fact label={c.lifeLimit ? 'Life limit' : 'Overhaul interval'}>{life ? `${life.toLocaleString()} h` : 'No limit'}</Fact>
        <Fact label="Hours left">{left === null ? '∞' : `${left.toLocaleString()} h`}</Fact>
        <Fact label="Airframe hours when fitted">{c.installedHours.toLocaleString()} h</Fact>
      </div>
      {kids.length > 0 && <div style={{ marginBottom: 20 }}><div className="eyebrow" style={{ marginBottom: 8 }}>Parts inside</div>{kids.map(k => <div key={k.id} className="hi" style={{ fontSize: 13, marginBottom: 4 }}>{k.name} <span className="num muted">{k.pn}</span></div>)}</div>}
      {c.aircraftId && (canEdit
        ? (confirm
          ? <div><div className="muted" style={{ fontSize: 12.5, marginBottom: 10 }}>Take this part off the aircraft{kids.length ? ' together with the parts inside it' : ''}? Its hours are kept, so it can be fitted again later.</div>
              <div className="row gap-8"><button className="btn ghost" onClick={() => setConfirm(false)}>Cancel</button><button className="btn primary" onClick={() => { removeComponent(c.id); toast.push(`${c.name} removed from ${ac?.registration ?? 'the aircraft'}.`, 'success'); onClose(); }}>Yes, remove it</button></div></div>
          : <button className="btn ghost" onClick={() => setConfirm(true)}><X size={15} /> Remove from aircraft</button>)
        : <div className="muted" style={{ fontSize: 12 }}>You lack edit access to Components.</div>)}
    </Drawer>
  );
};

/* ================= ASSIGN MPD TASK ================= */
export interface MpdTask { ref: string; task: string; interval: string; rev: string; status: string; compliance: number }

export const AssignTaskDrawer: React.FC<{ tasks: MpdTask[]; initialRef?: string; onClose: () => void }> = ({ tasks, initialRef, onClose }) => {
  const { aircraft, workOrders, createWorkOrder } = useStore();
  const toast = useToast();
  const current = tasks.filter(t => t.status === 'current');
  const [ref, setRef] = useState(initialRef && current.some(t => t.ref === initialRef) ? initialRef : current[0]?.ref ?? '');
  const [aircraftId, setAircraftId] = useState(() => aircraft[0]?.id ?? '');
  const [dueDate, setDueDate] = useState(() => addDays(today(), 14));
  const [assignee, setAssignee] = useState('');
  const [hours, setHours] = useState('8');
  const [err, setErr] = useState('');
  const t = tasks.find(x => x.ref === ref);
  const save = () => {
    if (!t) return setErr('Choose a task.');
    if (!aircraftId) return setErr('Choose an aircraft.');
    if (!dueDate) return setErr('Choose a due date.');
    const h = parseFloat(hours);
    if (isNaN(h) || h < 0) return setErr('Estimated hours must be 0 or more.');
    const reg = aircraft.find(a => a.id === aircraftId)?.registration ?? '';
    const title = `[MPD] ${t.ref}: ${t.task} — ${reg}`;
    if (workOrders.some(w => w.title === title && w.state !== 'closed')) return setErr(`A work order for ${t.ref} on ${reg} is already open.`);
    createWorkOrder({ aircraftId, title, type: 'scheduled', priority: 'med', manHoursEst: h, assignee: assignee.trim(), zone: 'MPD task', dueDate });
    toast.push(`Work order opened for ${t.ref} on ${reg}.`, 'success');
    onClose();
  };
  return (
    <Drawer title="Assign Task" subtitle="Turns a programme task into a work order" icon={<ClipboardCheck size={20} className="tcyan" />} info="form.mpd" onClose={onClose}>
      <Field label="Programme task" info="form.mpd.task">
        <select className="select" value={ref} onChange={e => setRef(e.target.value)}>
          {current.map(x => <option key={x.ref} value={x.ref}>{x.ref} — {x.task} ({x.interval})</option>)}
        </select>
      </Field>
      <Field label="Aircraft" info="form.mpd.aircraft">
        <select className="select" value={aircraftId} onChange={e => setAircraftId(e.target.value)}>
          {aircraft.map(a => <option key={a.id} value={a.id}>{a.registration} — {a.model} {a.variant}</option>)}
        </select>
      </Field>
      <div className="grid-2col" style={{ gap: 12 }}>
        <Field label="Due date" info="form.mpd.due"><input className="input" type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} /></Field>
        <Field label="Estimated hours" info="form.mpd.hours"><input className="input num" type="number" min="0" value={hours} onChange={e => setHours(e.target.value)} /></Field>
      </div>
      <Field label="Assigned to" info="form.mpd.assignee"><input className="input" placeholder="Engineer name" value={assignee} onChange={e => setAssignee(e.target.value)} /></Field>
      <ErrorLine msg={err} />
      <button className="btn primary" style={{ width: '100%', justifyContent: 'center', padding: 12 }} onClick={save}><Check size={16} /> Open Work Order</button>
    </Drawer>
  );
};

/* ================= COMPARE REVISIONS ================= */
export const CompareRevDrawer: React.FC<{ tasks: MpdTask[]; onClose: () => void }> = ({ tasks, onClose }) => {
  const revs = Array.from(new Set(tasks.map(t => t.rev))).sort((a, b) => parseInt(a.replace(/\D/g, ''), 10) - parseInt(b.replace(/\D/g, ''), 10));
  const [from, setFrom] = useState(revs[0] ?? '');
  const [to, setTo] = useState(revs[revs.length - 1] ?? '');
  const inFrom = tasks.filter(t => t.rev === from);
  const inTo = tasks.filter(t => t.rev === to);
  const same = from === to;
  const row = (t: MpdTask) => (
    <div key={t.ref} className="row between" style={{ padding: '8px 0', borderBottom: '1px solid var(--line)', fontSize: 13 }}>
      <span><span className="num hi">{t.ref}</span> <span>{t.task}</span></span><span className="num muted">{t.interval}</span>
    </div>
  );
  return (
    <Drawer title="Compare Revisions" subtitle="What each revision of the MPD holds" icon={<GitCompare size={20} className="tcyan" />} info="form.mpdcmp" onClose={onClose}>
      <div className="grid-2col" style={{ gap: 12 }}>
        <Field label="From" info="form.mpdcmp.pick"><select className="select" value={from} onChange={e => setFrom(e.target.value)}>{revs.map(r => <option key={r}>{r}</option>)}</select></Field>
        <Field label="To"><select className="select" value={to} onChange={e => setTo(e.target.value)}>{revs.map(r => <option key={r}>{r}</option>)}</select></Field>
      </div>
      {same
        ? <div className="muted" style={{ fontSize: 13 }}>Choose two different revisions to compare.</div>
        : <>
            <div className="eyebrow" style={{ margin: '6px 0 6px' }}>Tasks in {from} ({inFrom.length})</div>
            <div style={{ marginBottom: 18 }}>{inFrom.length ? inFrom.map(row) : <div className="muted" style={{ fontSize: 12.5 }}>None listed.</div>}</div>
            <div className="eyebrow" style={{ margin: '6px 0 6px' }}>Tasks in {to} ({inTo.length})</div>
            <div style={{ marginBottom: 18 }}>{inTo.length ? inTo.map(row) : <div className="muted" style={{ fontSize: 12.5 }}>None listed.</div>}</div>
            <div className="muted" style={{ fontSize: 12 }}>Tasks still marked Superseded were replaced by a later revision. This list is sample data, so it only compares the six example tasks.</div>
          </>}
    </Drawer>
  );
};


/* ================= ADD DIRECTIVE (AD / SB) ================= */
export const AddDirectiveDrawer: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { aircraft, addDirective } = useStore();
  const toast = useToast();
  const models = Array.from(new Set(aircraft.map(a => a.model)));
  const [kind, setKind] = useState<'AD' | 'SB'>('AD');
  const [ref, setRef] = useState(''); const [subject, setSubject] = useState('');
  const [authority, setAuthority] = useState<ADSB['authority']>('EASA');
  const [classification, setClassification] = useState<ADSB['classification']>('mandatory');
  const [issueDate, setIssueDate] = useState(today()); const [effectiveDate, setEffectiveDate] = useState(today());
  const [revision, setRevision] = useState('—');
  const [picked, setPicked] = useState<string[]>(models);
  const [err, setErr] = useState('');
  const save = () => {
    if (!ref.trim()) return setErr('Enter the reference number.');
    if (!subject.trim()) return setErr('Enter the subject.');
    if (!picked.length) return setErr('Choose at least one aircraft model it applies to.');
    if (effectiveDate < issueDate) return setErr('The effective date cannot be before the issue date.');
    const r = addDirective({ ref, kind, subject: subject.trim(), authority, classification, issueDate, effectiveDate, revision: revision.trim() ? (revision.trim().toLowerCase().startsWith('rev') || revision.trim() === '—' ? revision.trim() : `Rev ${revision.trim()}`) : '—', applicableModels: picked, status: 'open', compliance: 0 });
    if (!r.ok) return setErr(r.error ?? 'Could not add the directive.');
    toast.push(`${ref.trim()} added. It starts as Open at 0%.`, 'success');
    onClose();
  };
  return (
    <Drawer title="Add Directive" subtitle="New AD or SB to track" icon={<FileWarning size={20} className="tcyan" />} info="form.adsb" onClose={onClose}>
      <div className="grid-2col" style={{ gap: 12 }}>
        <Field label="Type" info="form.adsb.kind">
          <select className="select" value={kind} onChange={e => { const k = e.target.value as 'AD' | 'SB'; setKind(k); setClassification(k === 'AD' ? 'mandatory' : 'recommended'); }}>
            <option value="AD">AD — Airworthiness Directive</option><option value="SB">SB — Service Bulletin</option>
          </select>
        </Field>
        <Field label="Reference" info="form.adsb.ref"><input className="input num" placeholder={kind === 'AD' ? 'e.g. AD-2026-20-4' : 'e.g. SB-737-32-1190'} value={ref} onChange={e => setRef(e.target.value)} /></Field>
      </div>
      <Field label="Subject" info="form.adsb.subject"><input className="input" placeholder="e.g. Wing spar corrosion survey" value={subject} onChange={e => setSubject(e.target.value)} /></Field>
      <div className="grid-2col" style={{ gap: 12 }}>
        <Field label="Authority" info="form.adsb.authority">
          <select className="select" value={authority} onChange={e => setAuthority(e.target.value as ADSB['authority'])}><option>EASA</option><option>FAA</option><option>OEM</option></select>
        </Field>
        <Field label="Class" info="form.adsb.class">
          <select className="select" value={classification} onChange={e => setClassification(e.target.value as ADSB['classification'])}><option value="mandatory">Mandatory</option><option value="recommended">Recommended</option><option value="optional">Optional</option></select>
        </Field>
        <Field label="Issued" info="form.adsb.issued"><input className="input" type="date" value={issueDate} onChange={e => setIssueDate(e.target.value)} /></Field>
        <Field label="Effective" info="form.adsb.effective"><input className="input" type="date" value={effectiveDate} onChange={e => setEffectiveDate(e.target.value)} /></Field>
      </div>
      <Field label="Revision" info="form.adsb.rev"><input className="input" placeholder="A, B, C or — for the original" value={revision} onChange={e => setRevision(e.target.value)} /></Field>
      <Field label="Applies to" info="form.adsb.models">
        <div className="row gap-8 wrap">
          {models.map(m => (
            <label key={m} className="row gap-8" style={{ fontSize: 13, cursor: 'pointer' }}>
              <input type="checkbox" checked={picked.includes(m)} onChange={e => setPicked(p => e.target.checked ? [...p, m] : p.filter(x => x !== m))} />{m}
            </label>
          ))}
        </div>
      </Field>
      <ErrorLine msg={err} />
      <button className="btn primary" style={{ width: '100%', justifyContent: 'center', padding: 12 }} onClick={save}><Check size={16} /> Add Directive</button>
    </Drawer>
  );
};

/* ================= DIRECTIVE DETAIL ================= */
export const DirectiveDetailDrawer: React.FC<{ id: string; onClose: () => void }> = ({ id, onClose }) => {
  const { adsb, aircraft, updateDirective, can } = useStore();
  const toast = useToast();
  const a = adsb.find(x => x.id === id);
  const [status, setStatus] = useState<ADSB['status']>(a?.status ?? 'open');
  const [pct, setPct] = useState(String(a?.compliance ?? 0));
  const [err, setErr] = useState('');
  if (!a) return null;
  const canEdit = can('adsb', 'edit');
  const affected = aircraft.filter(x => a.applicableModels.includes(x.model));
  const save = () => {
    const p = parseFloat(pct);
    if (isNaN(p) || p < 0 || p > 100) return setErr('Compliance must be between 0 and 100.');
    if (status === 'open' && p > 0) return setErr('Open means nothing is done yet. Use In-work for a partly done notice.');
    if (status === 'in-work' && (p <= 0 || p >= 100)) return setErr('In-work means started but not finished. Use a figure above 0 and below 100.');
    updateDirective(a.id, { status, compliance: status === 'complied' ? 100 : p });
    toast.push(`${a.ref} updated.`, 'success');
    onClose();
  };
  return (
    <Drawer title={a.ref} subtitle={a.subject} icon={<FileWarning size={20} className="tcyan" />} info="form.adsb.detail" onClose={onClose}>
      <div className="grid-2col" style={{ gap: 16, marginBottom: 20 }}>
        <Fact label="Type">{a.kind === 'AD' ? 'Airworthiness Directive' : 'Service Bulletin'}</Fact>
        <Fact label="Authority">{a.authority}</Fact>
        <Fact label="Class"><span style={{ textTransform: 'capitalize' }} className={a.classification === 'mandatory' ? 'tred' : ''}>{a.classification}</span></Fact>
        <Fact label="Revision">{a.revision}</Fact>
        <Fact label="Issued">{a.issueDate}</Fact>
        <Fact label="Effective">{a.effectiveDate}</Fact>
        <Fact label="Applies to">{a.applicableModels.join(', ')}</Fact>
        <Fact label="Aircraft affected">{affected.length ? `${affected.length}: ${affected.map(x => x.registration).join(', ')}` : 'None in your fleet'}</Fact>
      </div>
      <div className="eyebrow" style={{ marginBottom: 8 }}>Progress</div>
      {canEdit ? (
        <>
          <div className="grid-2col" style={{ gap: 12 }}>
            <Field label="Status" info="form.adsb.status">
              <select className="select" value={status} onChange={e => { const v = e.target.value as ADSB['status']; setStatus(v); if (v === 'complied') setPct('100'); if (v === 'open') setPct('0'); }}>
                <option value="open">Open</option><option value="in-work">In-work</option><option value="complied">Complied</option><option value="n/a">N/A</option>
              </select>
            </Field>
            <Field label="Fleet compliance %" info="form.adsb.pct"><input className="input num" type="number" min="0" max="100" disabled={status === 'complied'} value={pct} onChange={e => setPct(e.target.value)} /></Field>
          </div>
          <ErrorLine msg={err} />
          <button className="btn primary" style={{ width: '100%', justifyContent: 'center', padding: 12 }} onClick={save}><Check size={16} /> Save</button>
        </>
      ) : (
        <div className="hi" style={{ fontSize: 13.5 }}>{a.status} · {a.compliance}%<div className="muted" style={{ fontSize: 12, marginTop: 8 }}>You lack edit access to AD / SB Tracking.</div></div>
      )}
    </Drawer>
  );
};
