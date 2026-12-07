import React, { useState } from 'react';
import { Boxes, ChevronRight, ChevronDown, Plus } from 'lucide-react';
import { PageHeader, StatusBadge, Bar, Th } from '../components/ui';
import { InfoTip } from '../components/InfoTip';
import { useStore } from '../context/store';
import type { Component } from '../data/types';
import { InstallComponentDrawer, ComponentDetailDrawer } from './MroDrawers';

export const ComponentsModule: React.FC = () => {
  const { components, aircraft, can } = useStore();
  const [installing, setInstalling] = useState(false);
  const [sel, setSel] = useState<string | null>(null);
  const canWrite = can('components', 'write');
  const [acId, setAcId] = useState(() => aircraft[0]?.id ?? '');
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const list = components.filter(c => c.aircraftId === acId);
  const roots = list.filter(c => !c.parentId);
  const children = (id: string) => list.filter(c => c.parentId === id);

  const Row: React.FC<{ c: Component; depth: number }> = ({ c, depth }) => {
    const kids = children(c.id);
    const life = c.lifeLimit ?? c.tbo ?? 0;
    const used = c.lifeLimit ? c.sinceNew : c.sinceOverhaul;
    const pct = life ? (used / life) * 100 : 0;
    return (
      <>
        <tr onClick={() => setSel(c.id)} tabIndex={0} onKeyDown={e => { if (e.key === 'Enter') setSel(c.id); }} style={{ cursor: 'pointer' }}>
          <td>
            <div className="row gap-8" style={{ paddingLeft: depth * 22 }}>
              {kids.length ? <span role="button" aria-label="Open or close the parts inside" onClick={e => { e.stopPropagation(); setOpen(o => ({ ...o, [c.id]: !o[c.id] })); }} style={{ display: 'inline-flex' }}>{open[c.id] ? <ChevronDown size={15} className="muted" /> : <ChevronRight size={15} className="muted" />}</span> : <span style={{ width: 15 }} />}
              <Boxes size={15} className={depth === 0 ? 'tcyan' : 'muted'} />
              <span className="hi" style={{ fontWeight: depth === 0 ? 600 : 400 }}>{c.name}</span>
            </div>
          </td>
          <td className="num muted">{c.pn}</td>
          <td className="num muted">{c.sn}</td>
          <td className="num">{c.position}</td>
          <td style={{ width: 160 }}>
            <Bar value={pct} color={pct > 85 ? 'var(--red)' : pct > 65 ? 'var(--amber)' : 'var(--cyan)'} />
            <div className="num muted" style={{ fontSize: 10.5, marginTop: 4 }}>{used.toLocaleString()} / {life ? life.toLocaleString() : '∞'} h</div>
          </td>
          <td><StatusBadge status={c.status} /></td>
        </tr>
        {open[c.id] && kids.map(k => <Row key={k.id} c={k} depth={depth + 1} />)}
      </>
    );
  };

  return (
    <div>
      <PageHeader eyebrow="CAMO · Airworthiness" title="Component Management"
        sub="Hierarchical assembly tree with service-life and overhaul tracking." info="comp.page"
        actions={<><button className="btn primary" disabled={!canWrite} title={canWrite ? '' : 'You lack write access to Components'} onClick={() => setInstalling(true)}><Plus size={15} /> Install Component</button><InfoTip k="comp.install" size={14} /></>} />

      <div className="row gap-8 wrap" style={{ marginBottom: 16 }}>
        <span className="eyebrow" style={{ alignSelf: 'center' }}>Aircraft</span>
        <select className="select" style={{ width: 260 }} value={acId} onChange={e => { setAcId(e.target.value); setOpen({}); }}>
          {aircraft.map(a => <option key={a.id} value={a.id}>{a.registration} — {a.model} {a.variant}</option>)}
        </select>
        <InfoTip k="comp.picker" size={14} />
      </div>

      <div className="panel fade-up">
        <table className="tbl">
          <thead><tr><Th info="comp.col.name">Component</Th><Th info="comp.col.pn">Part No.</Th><Th info="comp.col.sn">Serial</Th><Th info="comp.col.pos">Position</Th><Th info="comp.col.life">Life / Overhaul</Th><Th info="comp.col.status">Status</Th></tr></thead>
          <tbody>
            {roots.length ? roots.map(c => <Row key={c.id} c={c} depth={0} />)
              : <tr><td colSpan={6} className="muted" style={{ textAlign: 'center', padding: 30 }}>No components installed on this aircraft.</td></tr>}
          </tbody>
        </table>
      </div>
      {installing && <InstallComponentDrawer aircraftId={acId} onClose={() => setInstalling(false)} />}
      {sel && <ComponentDetailDrawer id={sel} onClose={() => setSel(null)} />}
    </div>
  );
};
