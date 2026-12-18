import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { GitBranch, ShieldCheck, History, Upload, Plus, AlertTriangle, X, Check, Zap, ClipboardCheck, Plane, Droplets, Layers } from 'lucide-react';
import { Drawer, Field, ErrorLine } from '../components/Drawer';
import { PageHeader, PanelHead, StatusBadge, Bar, KpiCard, Th } from '../components/ui';
import { InfoTip } from '../components/InfoTip';
import { useStore } from '../context/store';
import { useToast } from '../components/Toast';
import { structuralSnapshot, defaultProfile, normSettings, ENV_LABELS, ENV_HELP, HAUL_LABELS } from '../lib/structProfile';
import type { HaulClass } from '../lib/structProfile';
import type { StructuralRepair, LoadPath, DTICategory, RepairType } from '../lib/structural';
import type { EnvCategory, CorrosionMember, CorrosionFinding } from '../data/types';

/* ---------------- CONFIGURATION MANAGEMENT ---------------- */
export const ConfigurationModule: React.FC = () => {
  const { aircraft } = useStore();
  const [acId, setAcId] = useState(() => aircraft[0]?.id ?? '');
  const ac = aircraft.find(a => a.id === acId) ?? aircraft[0];
  const timeline = [
    { phase: 'As-Designed', date: '2014-03-01', desc: 'OEM baseline configuration delivered', state: 'locked' },
    { phase: 'As-Built', date: '2014-06-18', desc: 'Final assembly + customer options (winglets, IFE)', state: 'locked' },
    { phase: 'Mod SB-737-118', date: '2018-09-22', desc: 'Fuel tank flammability reduction installed', state: 'applied' },
    { phase: 'Mod STC-21442', date: '2021-02-10', desc: 'ADS-B Out upgrade, GPS sensor swap', state: 'applied' },
    { phase: 'As-Maintained', date: '2026-05-30', desc: `Current effective configuration — ${ac?.registration ?? ''}`, state: 'current' },
  ];
  return (
    <div>
      <PageHeader eyebrow="CAMO · Lifecycle" title="Configuration Management"
        sub="As-Designed → As-Built → As-Maintained lifecycle with deviation tracking." info="config.page" />
      <div className="row gap-8 wrap" style={{ marginBottom: 18 }}>
        <span className="eyebrow" style={{ alignSelf: 'center', display: 'flex', alignItems: 'center' }}>Aircraft<InfoTip k="config.picker" size={12} /></span>
        <select className="select" style={{ width: 260 }} value={acId} onChange={e => setAcId(e.target.value)}>
          {aircraft.map(a => <option key={a.id} value={a.id}>{a.registration} — {a.model} {a.variant}</option>)}
        </select>
      </div>
      <div className="panel fade-up">
        <PanelHead title={`Configuration Evolution — ${ac?.registration ?? ''}`} info="config.timeline" icon={<GitBranch size={15} className="tcyan" />} />
        <div style={{ padding: 20 }}>
          {timeline.map((t, i) => (
            <div key={t.phase} className="row gap-16" style={{ marginBottom: i < timeline.length - 1 ? 0 : 0 }}>
              <div className="col" style={{ alignItems: 'center', width: 24 }}>
                <div style={{ width: 14, height: 14, borderRadius: '50%', flexShrink: 0, background: t.state === 'current' ? 'var(--cyan)' : t.state === 'applied' ? 'var(--green)' : 'var(--text-faint)', boxShadow: t.state === 'current' ? '0 0 12px var(--cyan-glow)' : 'none' }} />
                {i < timeline.length - 1 && <div style={{ width: 2, flex: 1, minHeight: 32, background: 'var(--line)', marginTop: 2 }} />}
              </div>
              <div style={{ paddingBottom: 24, flex: 1 }}>
                <div className="row gap-12" style={{ marginBottom: 4 }}>
                  <span className="hi" style={{ fontWeight: 600, fontSize: 14 }}>{t.phase}</span>
                  <span className="num muted" style={{ fontSize: 11.5 }}>{t.date}</span>
                  <span className={`badge ${t.state === 'current' ? 'ok' : t.state === 'applied' ? 'info' : 'muted'}`} style={{ fontSize: 9 }}>{t.state}</span>
                </div>
                <div className="muted" style={{ fontSize: 13 }}>{t.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ---------------- STRUCTURAL FATIGUE INDEX (DTE/DTI) ---------------- */
const LOAD_PATH_COLORS: Record<LoadPath, string> = { primary: 'var(--red)', secondary: 'var(--amber)', tertiary: 'var(--cyan)' };
const LOAD_PATH_LABELS: Record<LoadPath, string> = { primary: 'Primary Load Path', secondary: 'Secondary Load Path', tertiary: 'Tertiary Load Path' };
const REPAIR_TYPES: RepairType[] = ['Doubler', 'Crack stop', 'Bushing replace', 'Splice', 'Patch', 'Modification', 'Corrosion blend'];
const ATA_ZONES = ['51 - Standard Practices', '52 - Doors', '53 - Fuselage', '54 - Nacelles/Pylons', '55 - Stabilizers', '56 - Windows', '57 - Wings'];
const WFD_COLORS = { none: 'var(--green)', emerging: 'var(--cyan)', elevated: 'var(--amber)', critical: 'var(--red)' };

const ENV_KEYS: EnvCategory[] = ['coastal', 'desert', 'humid', 'cold', 'mixed'];
const CORROSION_MEMBERS: CorrosionMember[] = ['Wing skin', 'Fuselage skin', 'Stringer', 'Former / frame', 'Spar', 'Rib', 'Floor beam', 'Pressure bulkhead', 'Landing gear bay', 'Door surround', 'Other'];
const CORROSION_LEVELS: Record<1 | 2 | 3, string> = { 1: 'Level 1: light, within limits', 2: 'Level 2: beyond limits, needs rework', 3: 'Level 3: urgent safety concern' };

export const StructuralModule: React.FC = () => {
  const { aircraft, flightLogs, structRepairs, corrosion, structProfiles, structCfg: rawCfg, can,
    addStructRepair, removeStructRepair, updateCorrosion, setStructProfile, setStructSettings } = useStore();
  const structCfg = normSettings(rawCfg);
  const toast = useToast();
  const [view, setView] = useState<'aircraft' | 'fleet'>('aircraft');
  const [acId, setAcId] = useState(() => aircraft[0]?.id ?? '');
  const ac = aircraft.find(a => a.id === acId) ?? aircraft[0];
  const canWrite = can('structural', 'write');
  const canEdit = can('structural', 'edit');

  const [showAddRepair, setShowAddRepair] = useState(false);
  const [showCorrosion, setShowCorrosion] = useState(false);
  const [showAssume, setShowAssume] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'repairs' | 'corrosion' | 'intervals' | 'drivers'>('overview');

  const profile = structProfiles[ac?.id ?? ''] ?? defaultProfile();
  const repairs = useMemo(() => structRepairs.filter(r => r.aircraftId === ac?.id), [structRepairs, ac]);
  const acCorrosion = useMemo(() => corrosion.filter(c => c.aircraftId === ac?.id), [corrosion, ac]);
  const snap = useMemo(
    () => ac ? structuralSnapshot(ac, repairs, profile, structCfg, flightLogs.filter(f => f.aircraftId === ac.id)) : null,
    [ac, repairs, profile, structCfg, flightLogs],
  );

  if (!ac || !snap) {
    return <div><PageHeader eyebrow="Engineering · Structures" title="Structural Fatigue Index (DTE/DTI)" info="sfi.page" /><div className="muted">No aircraft yet.</div></div>;
  }
  const { sfi, fp, hardLandings, envSeverity } = snap;
  const openCorrosion = acCorrosion.filter(c => c.status === 'open');

  const toggles = (
    <div className="row gap-8" style={{ marginBottom: 14 }}>
      <button className={`btn sm ${view === 'aircraft' ? 'primary' : 'ghost'}`} onClick={() => setView('aircraft')}><Plane size={14} /> One aircraft</button>
      <button className={`btn sm ${view === 'fleet' ? 'primary' : 'ghost'}`} onClick={() => setView('fleet')}><Layers size={14} /> Whole fleet</button>
      <InfoTip k="sfi.views" size={13} />
    </div>
  );

  if (view === 'fleet') {
    return (
      <div>
        <PageHeader eyebrow="Engineering · Structures" title="Structural Fatigue Index (DTE/DTI)"
          sub="Each aircraft is scored on its own, and the fleet view puts them side by side." info="sfi.page" />
        {toggles}
        <FleetStructural onPick={id => { setAcId(id); setView('aircraft'); }} />
      </div>
    );
  }

  return (
    <div>
      <PageHeader eyebrow="Engineering · Structures" title="Structural Fatigue Index (DTE/DTI)"
        sub="Live structural fatigue assessment: load path classification, WFD monitoring and inspection interval derivation." info="sfi.page"
        actions={<>
          <button className="btn ghost" disabled={!canWrite} title={canWrite ? '' : 'You lack write access to Structural'} onClick={() => setShowCorrosion(true)}><Droplets size={15} /> Record Corrosion</button>
          <button className="btn primary" disabled={!canWrite} title={canWrite ? '' : 'You lack write access to Structural'} onClick={() => setShowAddRepair(true)}><Plus size={15} /> Log Repair</button>
        </>} />
      {toggles}

      {/* Aircraft + environment controls */}
      <div className="panel panel-pad fade-up" style={{ marginBottom: 16 }}>
        <div className="grid-2col" style={{ gap: 20 }}>
          <div>
            <div className="eyebrow" style={{ marginBottom: 8, display: 'flex', alignItems: 'center' }}>Aircraft<InfoTip k="sfi.aircraft" size={12} /></div>
            <select className="select" value={acId} onChange={e => setAcId(e.target.value)}>
              {aircraft.map(a => <option key={a.id} value={a.id}>{a.registration} — {a.model} {a.variant}</option>)}
            </select>
            <div className="muted" style={{ fontSize: 11.5, marginTop: 8 }}>
              {ac.totalCycles.toLocaleString()} cycles · {ac.totalHours.toLocaleString()} FH · MFG {ac.yearOfMfg}
            </div>
          </div>
          <div>
            <div className="eyebrow" style={{ marginBottom: 8, display: 'flex', alignItems: 'center' }}>Operating Environment<InfoTip k="sfi.env" size={12} /></div>
            <select className="select" value={profile.environment} disabled={!canEdit} onChange={e => setStructProfile(ac.id, { environment: e.target.value as EnvCategory })}>
              {ENV_KEYS.map(k => <option key={k} value={k}>{ENV_LABELS[k]}</option>)}
            </select>
            <div className="muted" style={{ fontSize: 11.5, marginTop: 8 }}>
              {ENV_HELP[profile.environment]}. Scores <span className="num tcyan">{envSeverity}/5</span> in the index.
            </div>
          </div>
        </div>
        <div className="grid-3col" style={{ gap: 16, marginTop: 16 }}>
          <div className="panel panel-pad" style={{ padding: 12, borderLeft: '3px solid var(--amber)' }}>
            <div className="eyebrow" style={{ fontSize: 9, marginBottom: 4, display: 'flex', alignItems: 'center' }}>Hard Landings<InfoTip k="sfi.hard" size={11} /></div>
            <div className="num tamber" style={{ fontSize: 22, fontWeight: 800 }}>{hardLandings}</div>
            <div className="row gap-8" style={{ fontSize: 10.5, marginTop: 4, alignItems: 'center' }}>
              <span className="muted">{fp.hardLandings} logged in flights + </span>
              <input aria-label="Hard landings before AirSENS" className="input num" type="number" min={0} max={999} disabled={!canEdit}
                value={profile.priorHardLandings} onChange={e => setStructProfile(ac.id, { priorHardLandings: parseInt(e.target.value, 10) || 0 })}
                style={{ width: 62, padding: '3px 6px', fontSize: 11 }} />
              <span className="muted">earlier</span>
            </div>
          </div>
          <div className="panel panel-pad" style={{ padding: 12, borderLeft: `3px solid ${sfi.bandColor}` }}>
            <div className="eyebrow" style={{ fontSize: 9, marginBottom: 4, display: 'flex', alignItems: 'center' }}>Structural AF Modifier<InfoTip k="sfi.mod" size={11} /></div>
            <div className="num" style={{ fontSize: 22, fontWeight: 800, color: sfi.bandColor }}>{sfi.structuralAFModifier.toFixed(2)}×</div>
            <div className="muted" style={{ fontSize: 10.5 }}>Applied to Amplification Factor</div>
          </div>
          <div className="panel panel-pad" style={{ padding: 12, borderLeft: `3px solid ${WFD_COLORS[sfi.wfdRisk]}` }}>
            <div className="eyebrow" style={{ fontSize: 9, marginBottom: 4, display: 'flex', alignItems: 'center' }}>WFD Risk<InfoTip k="sfi.wfd" size={11} /></div>
            <div className="num" style={{ fontSize: 18, fontWeight: 700, color: WFD_COLORS[sfi.wfdRisk], textTransform: 'capitalize' }}>{sfi.wfdRisk}</div>
            <div className="muted" style={{ fontSize: 10.5 }}>Widespread Fatigue Damage</div>
          </div>
        </div>
      </div>

      {/* Flight profile */}
      <div className="panel fade-up" style={{ marginBottom: 16 }}>
        <PanelHead title="Flight Profile" info="sfi.profile" icon={<Plane size={15} className="tcyan" />}
          right={<button className="btn ghost sm" onClick={() => setShowAssume(v => !v)}>Assumptions</button>} />
        <div style={{ padding: 18 }}>
          {fp.hasData ? (
            <>
              <div style={{ display: 'flex', height: 14, borderRadius: 100, overflow: 'hidden', background: 'var(--bg-deep)' }} role="img" aria-label={`${fp.pctBy.short}% short haul, ${fp.pctBy.long}% long haul, ${fp.pctBy.ultra}% ultra long haul`}>
                <div style={{ width: `${fp.pctBy.short}%`, background: 'var(--amber)' }} />
                <div style={{ width: `${fp.pctBy.long}%`, background: 'var(--blue)' }} />
                <div style={{ width: `${fp.pctBy.ultra}%`, background: 'var(--cyan)' }} />
              </div>
              <div className="grid-3col" style={{ gap: 16, marginTop: 14 }}>
                {([['short', `up to ${structCfg.shortHaulMaxHours} h a sector`, 'tamber'], ['long', `${structCfg.shortHaulMaxHours} to ${structCfg.longHaulMaxHours} h`, 'tblue'], ['ultra', `over ${structCfg.longHaulMaxHours} h`, 'tcyan']] as [HaulClass, string, string][]).map(([k, rng, col]) => (
                  <div key={k}><div className="eyebrow" style={{ fontSize: 9 }}>{HAUL_LABELS[k]} ({rng})</div><div className={`num ${col}`} style={{ fontSize: 20, fontWeight: 700 }}>{fp.pctBy[k]}%</div><div className="muted" style={{ fontSize: 11 }}>{fp.sectorsBy[k]} landings · {fp.hoursBy[k]} h</div></div>
                ))}
              </div>
              <div className="muted" style={{ fontSize: 11.5, marginTop: 10 }}>Average sector {fp.avgSectorHours} h · {fp.entries} flights logged</div>
            </>
          ) : <div className="muted" style={{ fontSize: 13 }}>No flights logged for this aircraft yet. The profile fills in as pilots log flights.</div>}
          {showAssume && (
            <div className="panel panel-pad" style={{ marginTop: 16, background: 'var(--bg-deep)' }}>
              <div className="eyebrow" style={{ marginBottom: 10, display: 'flex', alignItems: 'center' }}>Assumptions (whole fleet)<InfoTip k="sfi.assume" size={12} /></div>
              <div className="grid-3col" style={{ gap: 12 }}>
                <label style={{ fontSize: 12 }}>Short haul up to (hours)
                  <input className="input num" type="number" step="0.5" min={0.5} max={12} disabled={!canEdit} value={structCfg.shortHaulMaxHours} onChange={e => setStructSettings({ shortHaulMaxHours: parseFloat(e.target.value) })} />
                </label>
                <label style={{ fontSize: 12 }}>Long haul up to (hours)
                  <input className="input num" type="number" step="0.5" min={1} max={24} disabled={!canEdit} value={structCfg.longHaulMaxHours} onChange={e => setStructSettings({ longHaulMaxHours: parseFloat(e.target.value) })} />
                </label>
                {ENV_KEYS.map(k => (
                  <label key={k} style={{ fontSize: 12 }}>{ENV_LABELS[k]} scores (1 to 5)
                    <input className="input num" type="number" min={1} max={5} disabled={!canEdit} value={structCfg.envSeverity[k]} onChange={e => setStructSettings({ envSeverity: { [k]: parseInt(e.target.value, 10) } })} />
                  </label>
                ))}
              </div>
              <div className="muted" style={{ fontSize: 11.5, marginTop: 10, lineHeight: 1.6 }}>Haul limits confirmed by Promise Benebo. The environment scores are proposed, so she can adjust them.{canEdit ? '' : ' You lack edit access, so they are read-only.'}</div>
            </div>
          )}
        </div>
      </div>

      {/* SFI gauge */}
      <div className="grid-chart fade-up" style={{ gap: 14, marginBottom: 14 }}>
        <div className="panel panel-pad" style={{ borderLeft: `4px solid ${sfi.bandColor}` }}>
          <div className="row between" style={{ marginBottom: 12 }}>
            <div>
              <div className="eyebrow" style={{ marginBottom: 4, display: 'flex', alignItems: 'center' }}>Structural Fatigue Index<InfoTip k="sfi.index" size={12} /></div>
              <div className="num" style={{ fontSize: 52, fontWeight: 800, color: sfi.bandColor, lineHeight: 1 }}>{sfi.fatigueIndex}</div>
              <div className="muted" style={{ fontSize: 11 }}>out of 100</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span className="badge" style={{ fontSize: 11, padding: '6px 14px', color: sfi.bandColor, border: `1px solid ${sfi.bandColor}`, background: 'transparent', textTransform: 'capitalize' }}>{sfi.band}</span>
              <div className="muted" style={{ fontSize: 11.5, marginTop: 10, maxWidth: 260, lineHeight: 1.5, textAlign: 'left' }}>{sfi.recommendation}</div>
            </div>
          </div>
          <Bar value={sfi.fatigueIndex} max={100} color={sfi.bandColor} />
          <div className="row gap-0" style={{ marginTop: 6 }}>
            {[['0', '25', 'safe'], ['25', '50', 'elevated'], ['50', '75', 'high'], ['75', '100', 'critical']].map(([from, , label]) => (
              <div key={label} style={{ flex: 1, textAlign: 'center', fontSize: 9, color: 'var(--text-faint)', textTransform: 'capitalize' }}>{from} {label}</div>
            ))}
          </div>
        </div>

        <div className="col gap-12">
          {[
            { info: 'sfi.lp.primary', label: 'Primary Load Path Repairs', value: sfi.primaryRepairs, color: LOAD_PATH_COLORS.primary, warn: sfi.primaryRepairs >= 6 },
            { info: 'sfi.lp.secondary', label: 'Secondary Load Path Repairs', value: sfi.secondaryRepairs, color: LOAD_PATH_COLORS.secondary, warn: false },
            { info: 'sfi.lp.tertiary', label: 'Tertiary Load Path Repairs', value: sfi.tertiaryRepairs, color: LOAD_PATH_COLORS.tertiary, warn: false },
          ].map(s => (
            <div key={s.label} className="panel panel-pad" style={{ padding: 14, borderLeft: `3px solid ${s.color}` }}>
              <div className="row between">
                <div>
                  <div className="eyebrow" style={{ fontSize: 9, display: 'flex', alignItems: 'center' }}>{s.label}<InfoTip k={s.info} size={11} /></div>
                  <div className="num" style={{ fontSize: 26, fontWeight: 800, color: s.warn ? 'var(--red)' : s.color, marginTop: 2 }}>{s.value}</div>
                </div>
                {s.warn && <AlertTriangle size={20} className="tred" />}
              </div>
              {s.warn && s.value >= 6 && <div className="tred" style={{ fontSize: 10.5, marginTop: 4 }}>⚠ WFD threshold ({s.value >= 200 ? '200+' : '6+'}) exceeded</div>}
            </div>
          ))}
        </div>
      </div>

      {/* WFD warning banner */}
      {sfi.wfdRisk !== 'none' && (
        <div className="panel panel-pad fade-up" style={{ marginBottom: 14, borderLeft: `4px solid ${WFD_COLORS[sfi.wfdRisk]}`, background: 'var(--bg-deep)' }}>
          <div className="row gap-12">
            <AlertTriangle size={18} style={{ color: WFD_COLORS[sfi.wfdRisk], flexShrink: 0 }} />
            <div>
              <div className="hi" style={{ fontSize: 13, fontWeight: 700, marginBottom: 4, display: 'flex', alignItems: 'center' }}>Widespread Fatigue Damage Assessment<InfoTip k="sfi.wfdbanner" size={12} /></div>
              <div className="muted" style={{ fontSize: 12.5, lineHeight: 1.6 }}>{sfi.wfdMessage}</div>
            </div>
          </div>
        </div>
      )}

      {/* Tab bar */}
      <div className="row gap-8" style={{ marginBottom: 14 }}>
        {(['overview', 'repairs', 'corrosion', 'intervals', 'drivers'] as const).map(t => (
          <button key={t} className={`btn sm ${activeTab === t ? 'primary' : 'ghost'}`} onClick={() => setActiveTab(t)} style={{ textTransform: 'capitalize' }}>{t === 'intervals' ? 'Inspection Intervals' : t === 'drivers' ? 'Fatigue Drivers' : t === 'corrosion' ? `Corrosion (${openCorrosion.length} open)` : t.charAt(0).toUpperCase() + t.slice(1)}</button>
        ))}
        <InfoTip k="sfi.tabs" size={13} />
      </div>

      {/* Overview tab */}
      {activeTab === 'overview' && (
        <div className="grid-2col fade-up" style={{ gap: 14 }}>
          <div className="panel">
            <PanelHead title="Load Path Summary" info="sfi.lpsum" icon={<ShieldCheck size={15} className="tcyan" />} />
            <div style={{ padding: 18 }}>
              {(['primary', 'secondary', 'tertiary'] as LoadPath[]).map(lp => {
                const lpRepairs = repairs.filter(r => r.loadPath === lp);
                const max = lp === 'primary' ? 10 : 20;
                return (
                  <div key={lp} style={{ marginBottom: 16 }}>
                    <div className="row between" style={{ marginBottom: 6 }}>
                      <span className="hi" style={{ fontSize: 13 }}>{LOAD_PATH_LABELS[lp]}</span>
                      <span className="num" style={{ fontSize: 13, color: LOAD_PATH_COLORS[lp] }}>{lpRepairs.length} repair{lpRepairs.length !== 1 ? 's' : ''}</span>
                    </div>
                    <Bar value={lpRepairs.length} max={max} color={LOAD_PATH_COLORS[lp]} />
                    <div className="muted" style={{ fontSize: 10.5, marginTop: 4 }}>
                      {lp === 'primary' ? `Threshold: 6 repairs (WFD monitoring), 200 (critical)` : lp === 'secondary' ? 'Supporting structure — significant impact' : 'Minor/fairing — lowest criticality'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="panel">
            <PanelHead title="Engineering Summary" info="sfi.eng" icon={<Zap size={15} className="tamber" />} />
            <div style={{ padding: 18 }}>
              {[
                { label: 'Total Repairs Logged', val: repairs.length },
                { label: 'Corrosion-related Repairs', val: repairs.filter(r => r.corrosionInvolved).length },
                { label: 'Open Corrosion Findings', val: openCorrosion.length },
                { label: 'Hard Landing Related', val: repairs.filter(r => r.hardLandingRelated).length },
                { label: 'Category A Repairs', val: repairs.filter(r => r.dtiCategory === 'A').length },
                { label: 'Structural AF Modifier', val: `${sfi.structuralAFModifier.toFixed(2)}×` },
              ].map(s => (
                <div key={s.label} className="row between" style={{ padding: '9px 0', borderBottom: '1px solid var(--line)' }}>
                  <span className="muted" style={{ fontSize: 13 }}>{s.label}</span>
                  <span className="num hi" style={{ fontSize: 14, fontWeight: 600 }}>{s.val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Repairs tab */}
      {activeTab === 'repairs' && (
        <div className="panel fade-up">
          <PanelHead title={`Logged Repairs (${repairs.length})`} info="sfi.repairs" icon={<AlertTriangle size={15} className="tamber" />}
            right={<button className="btn ghost sm" disabled={!canWrite} onClick={() => setShowAddRepair(true)}><Plus size={14} /> Add</button>} />
          <table className="tbl">
            <thead><tr><Th info="sfi.col.id">ID</Th><Th info="sfi.col.loc">Location</Th><Th info="sfi.col.ata">ATA</Th><Th info="sfi.col.type">Type</Th><Th info="sfi.col.lp">Load Path</Th><Th info="sfi.col.dti">DTI Cat</Th><Th info="sfi.col.corr">Corrosion</Th><Th info="sfi.col.hard">Hard Ldg</Th><Th info="sfi.col.date">Date</Th><th></th></tr></thead>
            <tbody>
              {repairs.map(r => (
                <tr key={r.id}>
                  <td className="num hi">{r.id}</td>
                  <td>{r.location}</td>
                  <td className="num muted">{r.ataZone}</td>
                  <td className="muted">{r.repairType}</td>
                  <td><span className="badge" style={{ color: LOAD_PATH_COLORS[r.loadPath], border: `1px solid ${LOAD_PATH_COLORS[r.loadPath]}`, background: 'transparent', fontSize: 9, textTransform: 'capitalize' }}>{r.loadPath}</span></td>
                  <td><span className={`badge ${r.dtiCategory === 'A' ? 'aog' : r.dtiCategory === 'B' ? 'warn' : 'muted'}`}>Cat {r.dtiCategory}</span></td>
                  <td>{r.corrosionInvolved ? <span className="tamber" style={{ fontSize: 12 }}>Yes</span> : <span className="muted" style={{ fontSize: 12 }}>—</span>}</td>
                  <td>{r.hardLandingRelated ? <span className="tred" style={{ fontSize: 12 }}>Yes</span> : <span className="muted" style={{ fontSize: 12 }}>—</span>}</td>
                  <td className="num muted" style={{ fontSize: 11.5 }}>{r.dateLogged}</td>
                  <td>{canEdit && <button className="btn ghost sm" aria-label={`Remove ${r.id}`} style={{ padding: 6, color: 'var(--red)' }} onClick={() => removeStructRepair(r.id)}><X size={13} /></button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Corrosion tab */}
      {activeTab === 'corrosion' && (
        <div className="panel fade-up">
          <PanelHead title={`Corrosion Findings (${acCorrosion.length})`} info="sfi.corr" icon={<Droplets size={15} className="tamber" />}
            right={<button className="btn ghost sm" disabled={!canWrite} onClick={() => setShowCorrosion(true)}><Plus size={14} /> Record</button>} />
          <div className="grid-3col" style={{ gap: 12, padding: '14px 18px 4px' }}>
            {(['primary', 'secondary', 'tertiary'] as LoadPath[]).map(lp => (
              <div key={lp} style={{ borderLeft: `3px solid ${LOAD_PATH_COLORS[lp]}`, paddingLeft: 10 }}>
                <div className="eyebrow" style={{ fontSize: 9 }}>Open on {lp} structure</div>
                <div className="num" style={{ fontSize: 22, fontWeight: 800, color: LOAD_PATH_COLORS[lp] }}>{openCorrosion.filter(c => c.loadPath === lp).length}</div>
              </div>
            ))}
          </div>
          {acCorrosion.length === 0
            ? <div className="muted" style={{ padding: 18, fontSize: 13 }}>No corrosion recorded for {ac.registration}. Use Record Corrosion to add where it was found.</div>
            : (
              <table className="tbl">
                <thead><tr><Th info="sfi.ccol.member">Member</Th><Th info="sfi.ccol.lp">Load Path</Th><Th info="sfi.ccol.loc">Location</Th><Th info="sfi.ccol.level">Level</Th><Th>Found</Th><Th info="sfi.ccol.status">Status</Th></tr></thead>
                <tbody>
                  {acCorrosion.map(c => (
                    <tr key={c.id}>
                      <td><span className="num hi">{c.id}</span> <span className="muted">{c.member}</span></td>
                      <td><span className="badge" style={{ color: LOAD_PATH_COLORS[c.loadPath], border: `1px solid ${LOAD_PATH_COLORS[c.loadPath]}`, background: 'transparent', fontSize: 9, textTransform: 'capitalize' }}>{c.loadPath}</span></td>
                      <td>{c.location}<span className="muted num" style={{ fontSize: 11 }}> · ATA {c.ata}</span>{c.notes && <div className="muted" style={{ fontSize: 11.5 }}>{c.notes}</div>}</td>
                      <td className="num" style={{ color: c.level === 3 ? 'var(--red)' : c.level === 2 ? 'var(--amber)' : 'var(--green)', fontWeight: 700 }}>L{c.level}</td>
                      <td className="num muted" style={{ fontSize: 11.5 }}>{c.dateFound}</td>
                      <td>
                        <span className={`badge ${c.status === 'open' ? 'warn' : 'ok'}`} style={{ textTransform: 'capitalize' }}>{c.status}</span>
                        {canEdit && <button className="btn ghost sm" style={{ marginLeft: 8, fontSize: 11 }} onClick={() => updateCorrosion(c.id, { status: c.status === 'open' ? 'treated' : 'open' })}>{c.status === 'open' ? 'Mark treated' : 'Reopen'}</button>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
        </div>
      )}

      {/* Intervals tab */}
      {activeTab === 'intervals' && (
        <div className="panel fade-up">
          <PanelHead title="Derived Inspection Intervals" info="sfi.intervals" icon={<ShieldCheck size={15} className="tcyan" />}
            right={<span className="muted" style={{ fontSize: 11.5 }}>Intervals reduced by load path severity × DTI category × SFI</span>} />
          <table className="tbl">
            <thead><tr><Th info="sfi.col.id">Repair ID</Th><Th info="sfi.col.loc">Location</Th><Th info="sfi.col.fh">Interval (FH)</Th><Th info="sfi.col.fc">Interval (FC)</Th><Th info="sfi.col.why">Rationale</Th></tr></thead>
            <tbody>
              {sfi.repairIntervals.map(ri => {
                const repair = repairs.find(r => r.id === ri.repairId);
                return (
                  <tr key={ri.repairId}>
                    <td className="num hi">{ri.repairId}</td>
                    <td className="muted">{repair?.location}</td>
                    <td className="num"><span style={{ color: ri.intervalFH < 4000 ? 'var(--red)' : ri.intervalFH < 7000 ? 'var(--amber)' : 'var(--green)', fontWeight: 700 }}>{ri.intervalFH.toLocaleString()} FH</span></td>
                    <td className="num"><span style={{ color: ri.intervalFC < 3000 ? 'var(--red)' : ri.intervalFC < 5000 ? 'var(--amber)' : 'var(--green)', fontWeight: 700 }}>{ri.intervalFC.toLocaleString()} FC</span></td>
                    <td className="muted" style={{ fontSize: 11.5 }}>{ri.rationale}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Drivers tab */}
      {activeTab === 'drivers' && (
        <div className="panel fade-up">
          <PanelHead title="Fatigue Index Drivers" info="sfi.drivers" icon={<Zap size={15} className="tamber" />} />
          <div style={{ padding: 20 }}>
            {sfi.drivers.map((d, i) => (
              <div key={d.label} style={{ marginBottom: 18 }}>
                <div className="row between" style={{ marginBottom: 8 }}>
                  <span className="hi" style={{ fontSize: 13 }}>{d.label}</span>
                  <span className="row gap-12">
                    <span className="num muted" style={{ fontSize: 12 }}>Score: {d.value}</span>
                    <span className="num tcyan" style={{ fontSize: 13, fontWeight: 700 }}>{d.pct}%</span>
                  </span>
                </div>
                <Bar value={d.pct} max={100} color={i === 0 ? 'var(--red)' : i === 1 ? 'var(--amber)' : i === 2 ? 'var(--cyan)' : 'var(--blue)'} />
              </div>
            ))}
            <div className="panel panel-pad" style={{ marginTop: 20, background: 'var(--bg-deep)', borderLeft: '3px solid var(--cyan)' }}>
              <div className="eyebrow" style={{ marginBottom: 8, display: 'flex', alignItems: 'center' }}>Model Basis<InfoTip k="sfi.basis" size={12} /></div>
              <div className="muted" style={{ fontSize: 12, lineHeight: 1.7 }}>
                Structural Fatigue Index computed per Promise Benebo's engineering model: takeoff/landing cycles, pressurisation cycles, environment and corrosion, hard landings, and accumulated repairs weighted by load path (Primary 3×, Secondary 1.5×, Tertiary 0.5×) and DTI category. WFD threshold per AMC 20-20 and FAA AC 91-56. Damage tolerance intervals derived from stress-raiser coalescence risk above 6 primary load path repairs.
              </div>
            </div>
          </div>
        </div>
      )}

      {showAddRepair && <AddRepairDrawer onClose={() => setShowAddRepair(false)} onSave={r => { const { id: _drop, ...rest } = r; addStructRepair(ac.id, { ...rest, cyclesAtRepair: ac.totalCycles }); setShowAddRepair(false); toast.push(`Repair logged on ${ac.registration}. Fatigue index updated.`, 'success'); }} />}
      {showCorrosion && <RecordCorrosionDrawer aircraftId={ac.id} onClose={() => setShowCorrosion(false)} />}
    </div>
  );
};

/* ---- Add Repair Drawer ---- */
const AddRepairDrawer: React.FC<{ onClose: () => void; onSave: (r: StructuralRepair) => void }> = ({ onClose, onSave }) => {
  const [id] = useState(() => `RPR-${String(Math.floor(Math.random() * 9000 + 1000))}`);
  const [location, setLocation] = useState('');
  const [ataZone, setAtaZone] = useState('53 - Fuselage');
  const [repairType, setRepairType] = useState<RepairType>('Doubler');
  const [loadPath, setLoadPath] = useState<LoadPath>('primary');
  const [dtiCategory, setDtiCategory] = useState<DTICategory>('C');
  const [corrosion, setCorrosion] = useState(false);
  const [hardLanding, setHardLanding] = useState(false);

  const save = () => {
    if (!location.trim()) { alert('Please enter the repair location.'); return; }
    onSave({ id, location: location.trim(), ataZone: ataZone.split(' - ')[0], repairType, loadPath, dtiCategory, cyclesAtRepair: 0, corrosionInvolved: corrosion, hardLandingRelated: hardLanding, dateLogged: new Date().toISOString().slice(0, 10) });
  };

  return (
    <>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.6)', zIndex: 50, backdropFilter: 'blur(3px)' }} />
      <div className="fade-up" style={{ position: 'fixed', top: 0, right: 0, height: '100vh', width: 'min(500px,94vw)', background: 'var(--bg-panel)', borderLeft: '1px solid var(--line-bright)', zIndex: 51, overflowY: 'auto', boxShadow: '-20px 0 60px rgba(0,0,0,.6)' }}>
        <div className="row between" style={{ padding: '18px 22px', borderBottom: '1px solid var(--line)' }}>
          <div className="row gap-12">
            <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--bg-elevated)', display: 'grid', placeItems: 'center' }}><ShieldCheck size={20} className="tcyan" /></div>
            <div><div className="hi" style={{ fontSize: 17, fontWeight: 700, display: 'flex', alignItems: 'center' }}>Log Structural Repair<InfoTip k="sfi.log" size={14} /></div><div className="muted num" style={{ fontSize: 12 }}>{id}</div></div>
          </div>
          <button className="btn ghost sm" onClick={onClose} style={{ padding: 8 }}><X size={16} /></button>
        </div>
        <div style={{ padding: 22 }}>
          <F label="Location / Description" info="sfi.log.loc"><input className="input" placeholder="e.g. Wing lower skin STA 540" value={location} onChange={e => setLocation(e.target.value)} /></F>
          <div className="grid-2col" style={{ gap: 12 }}>
            <F label="ATA Zone" info="sfi.log.ata"><select className="select" value={ataZone} onChange={e => setAtaZone(e.target.value)}>{ATA_ZONES.map(z => <option key={z}>{z}</option>)}</select></F>
            <F label="Repair Type" info="sfi.log.type"><select className="select" value={repairType} onChange={e => setRepairType(e.target.value as RepairType)}>{REPAIR_TYPES.map(t => <option key={t}>{t}</option>)}</select></F>
          </div>
          <F label="Load Path Classification" info="sfi.log.lp">
            <div className="col gap-8">
              {(['primary', 'secondary', 'tertiary'] as LoadPath[]).map(lp => (
                <button key={lp} className="row gap-12" onClick={() => setLoadPath(lp)}
                  style={{ padding: '10px 14px', background: loadPath === lp ? 'var(--bg-elevated)' : 'var(--bg-deep)', border: `1px solid ${loadPath === lp ? LOAD_PATH_COLORS[lp] : 'var(--line)'}`, borderRadius: 8, textAlign: 'left' }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: LOAD_PATH_COLORS[lp], flexShrink: 0 }} />
                  <div>
                    <div className="hi" style={{ fontSize: 13, fontWeight: 600 }}>{LOAD_PATH_LABELS[lp]}</div>
                    <div className="muted" style={{ fontSize: 11 }}>{lp === 'primary' ? 'Main structural load bearing — most critical, highest fatigue impact' : lp === 'secondary' ? 'Supporting structure — significant contribution to fatigue index' : 'Minor/fairing structure — lowest criticality'}</div>
                  </div>
                  {loadPath === lp && <Check size={16} style={{ color: LOAD_PATH_COLORS[lp], marginLeft: 'auto', flexShrink: 0 }} />}
                </button>
              ))}
            </div>
          </F>
          <F label="DTI Category" info="sfi.log.dti">
            <div className="row gap-8">
              {(['A', 'B', 'C'] as DTICategory[]).map(c => (
                <button key={c} className={`btn sm ${dtiCategory === c ? 'primary' : 'ghost'}`} style={{ flex: 1, justifyContent: 'center' }} onClick={() => setDtiCategory(c)}>
                  Cat {c} {c === 'A' ? '— Critical' : c === 'B' ? '— Significant' : '— Standard'}
                </button>
              ))}
            </div>
          </F>
          <div className="col gap-8" style={{ margin: '4px 0 16px' }}>
            {[['corrosion', corrosion, setCorrosion, 'Corrosion involved in this repair'], ['hardLanding', hardLanding, setHardLanding, 'Associated with a hard landing event']].map(([key, val, setter, label]) => (
              <label key={key as string} className="row gap-8" style={{ cursor: 'pointer', fontSize: 13 }}>
                <input type="checkbox" checked={val as boolean} onChange={e => (setter as Function)(e.target.checked)} style={{ accentColor: 'var(--cyan)', width: 16, height: 16 }} />
                {label as string}<InfoTip k={`sfi.log.${key as string}`} size={12} />
              </label>
            ))}
          </div>
          <button className="btn primary" style={{ width: '100%', justifyContent: 'center', padding: 12 }} onClick={save}><Check size={16} /> Log Repair &amp; Update Index</button>
        </div>
      </div>
    </>
  );
};
const F: React.FC<{ label: string; children: React.ReactNode; info?: string }> = ({ label, children, info }) => (
  <div style={{ marginBottom: 14 }}><div className="eyebrow" style={{ marginBottom: 8, display: 'flex', alignItems: 'center' }}>{label}{info && <InfoTip k={info} size={12} />}</div>{children}</div>
);

/* ---- Fleet view: every aircraft scored on its own, side by side ---- */
const FleetStructural: React.FC<{ onPick: (id: string) => void }> = ({ onPick }) => {
  const { aircraft, flightLogs, structRepairs, corrosion, structProfiles, structCfg: rawCfg } = useStore();
  const structCfg = normSettings(rawCfg);
  const rows = useMemo(() => aircraft.map(a => {
    const profile = structProfiles[a.id] ?? defaultProfile();
    const snap = structuralSnapshot(a, structRepairs.filter(r => r.aircraftId === a.id), profile, structCfg, flightLogs.filter(f => f.aircraftId === a.id));
    const open = corrosion.filter(c => c.aircraftId === a.id && c.status === 'open').length;
    return { a, profile, snap, open, primary: snap.sfi.primaryRepairs };
  }), [aircraft, flightLogs, structRepairs, corrosion, structProfiles, structCfg]);
  const n = rows.length || 1;
  const avg = Math.round(rows.reduce((t, r) => t + r.snap.sfi.fatigueIndex, 0) / n);
  const worst = rows.reduce((w, r) => (r.snap.sfi.fatigueIndex > (w?.snap.sfi.fatigueIndex ?? -1) ? r : w), rows[0]);
  const hard = rows.reduce((t, r) => t + r.snap.hardLandings, 0);
  const open = rows.reduce((t, r) => t + r.open, 0);
  const watch = rows.filter(r => r.snap.sfi.band !== 'safe').length;
  const cards = [
    { label: 'Fleet average index', value: avg, sub: `${rows.length} aircraft scored`, info: 'sfi.fleet.avg' },
    { label: 'Highest index', value: worst ? worst.snap.sfi.fatigueIndex : 0, sub: worst?.a.registration ?? '-', info: 'sfi.fleet.worst' },
    { label: 'Aircraft above Safe', value: watch, sub: 'Elevated, High or Critical', info: 'sfi.fleet.watch' },
    { label: 'Hard landings', value: hard, sub: 'Logged plus earlier', info: 'sfi.hard' },
    { label: 'Open corrosion', value: open, sub: 'Across the fleet', info: 'sfi.corr' },
  ];
  return (
    <>
      <div className="grid-chart fade-up" style={{ gap: 12, marginBottom: 14, gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))' }}>
        {cards.map(c => (
          <div key={c.label} className="panel panel-pad" style={{ padding: 14 }}>
            <div className="eyebrow" style={{ fontSize: 9, display: 'flex', alignItems: 'center' }}>{c.label}<InfoTip k={c.info} size={11} /></div>
            <div className="num hi" style={{ fontSize: 26, fontWeight: 800, marginTop: 2 }}>{c.value}</div>
            <div className="muted" style={{ fontSize: 11 }}>{c.sub}</div>
          </div>
        ))}
      </div>
      <div className="panel fade-up">
        <PanelHead title="Fleet Structural Status" info="sfi.fleet" icon={<Layers size={15} className="tcyan" />} />
        <table className="tbl">
          <thead><tr><Th>Aircraft</Th><Th info="sfi.env">Environment</Th><Th>Cycles</Th><Th info="sfi.profile">Short / long / ultra</Th><Th info="sfi.hard">Hard ldgs</Th><Th info="sfi.lp.primary">Primary repairs</Th><Th info="sfi.corr">Open corrosion</Th><Th info="sfi.index">Index</Th></tr></thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.a.id} tabIndex={0} style={{ cursor: 'pointer' }} onClick={() => onPick(r.a.id)} onKeyDown={e => { if (e.key === 'Enter') onPick(r.a.id); }}>
                <td><span className="num hi">{r.a.registration}</span> <span className="muted" style={{ fontSize: 11.5 }}>{r.a.model}</span></td>
                <td className="muted">{ENV_LABELS[r.profile.environment]}</td>
                <td className="num">{r.a.totalCycles.toLocaleString()}</td>
                <td className="num">{r.snap.fp.hasData ? `${r.snap.fp.pctBy.short} / ${r.snap.fp.pctBy.long} / ${r.snap.fp.pctBy.ultra}%` : '-'}</td>
                <td className="num">{r.snap.hardLandings}</td>
                <td className="num" style={{ color: r.primary >= 6 ? 'var(--red)' : undefined }}>{r.primary}</td>
                <td className="num">{r.open}</td>
                <td><span className="num" style={{ fontWeight: 800, color: r.snap.sfi.bandColor }}>{r.snap.sfi.fatigueIndex}</span> <span className="badge" style={{ color: r.snap.sfi.bandColor, border: `1px solid ${r.snap.sfi.bandColor}`, background: 'transparent', fontSize: 9, textTransform: 'capitalize' }}>{r.snap.sfi.band}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};

/* ---- Record Corrosion Drawer ---- */
const RecordCorrosionDrawer: React.FC<{ aircraftId: string; onClose: () => void }> = ({ aircraftId, onClose }) => {
  const { aircraft, addCorrosion } = useStore();
  const toast = useToast();
  const [acId, setAcId] = useState(aircraftId);
  const [member, setMember] = useState<CorrosionMember>('Fuselage skin');
  const [loadPath, setLoadPath] = useState<CorrosionFinding['loadPath']>('primary');
  const [location, setLocation] = useState('');
  const [ata, setAta] = useState('53');
  const [level, setLevel] = useState<1 | 2 | 3>(1);
  const [dateFound, setDateFound] = useState(() => new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');
  const [err, setErr] = useState('');
  const save = () => {
    if (!location.trim()) return setErr('Say where on the aircraft it was found.');
    if (!dateFound) return setErr('Choose the date it was found.');
    if (dateFound > new Date().toISOString().slice(0, 10)) return setErr('The date found cannot be in the future.');
    addCorrosion({ aircraftId: acId, member, loadPath, location, ata, level, dateFound, status: 'open', notes });
    toast.push('Corrosion recorded.', 'success');
    onClose();
  };
  return (
    <Drawer title="Record Corrosion" subtitle="Where it was found and on what structure" icon={<Droplets size={20} className="tamber" />} info="sfi.corr.form" onClose={onClose}>
      <Field label="Aircraft" info="form.corr.aircraft">
        <select className="select" value={acId} onChange={e => setAcId(e.target.value)}>
          {aircraft.map(a => <option key={a.id} value={a.id}>{a.registration} — {a.model} {a.variant}</option>)}
        </select>
      </Field>
      <div className="grid-2col" style={{ gap: 12 }}>
        <Field label="Structural member" info="form.corr.member"><select className="select" value={member} onChange={e => setMember(e.target.value as CorrosionMember)}>{CORROSION_MEMBERS.map(m => <option key={m}>{m}</option>)}</select></Field>
        <Field label="Load path" info="form.corr.lp"><select className="select" value={loadPath} onChange={e => setLoadPath(e.target.value as CorrosionFinding['loadPath'])}><option value="primary">Primary</option><option value="secondary">Secondary</option><option value="tertiary">Tertiary</option></select></Field>
      </div>
      <Field label="Location" info="form.corr.loc"><input className="input" placeholder="e.g. LH wing lower skin, STA 240" value={location} onChange={e => setLocation(e.target.value)} /></Field>
      <div className="grid-2col" style={{ gap: 12 }}>
        <Field label="ATA zone" info="form.corr.ata"><select className="select" value={ata} onChange={e => setAta(e.target.value)}>{ATA_ZONES.map(z => <option key={z} value={z.split(' - ')[0]}>{z}</option>)}</select></Field>
        <Field label="Date found" info="form.corr.date"><input className="input" type="date" value={dateFound} onChange={e => setDateFound(e.target.value)} /></Field>
      </div>
      <Field label="Severity" info="form.corr.level">
        <select className="select" value={level} onChange={e => setLevel(parseInt(e.target.value, 10) as 1 | 2 | 3)}>
          {([1, 2, 3] as const).map(l => <option key={l} value={l}>{CORROSION_LEVELS[l]}</option>)}
        </select>
      </Field>
      <Field label="Notes (optional)" info="form.corr.notes"><input className="input" placeholder="e.g. found during C-check, blended out" value={notes} onChange={e => setNotes(e.target.value)} /></Field>
      <ErrorLine msg={err} />
      <button className="btn primary" style={{ width: '100%', justifyContent: 'center', padding: 12 }} onClick={save}><Check size={16} /> Record Corrosion</button>
    </Drawer>
  );
};

/* ---------------- AGEING AIRCRAFT ---------------- */
const ScheduleInspectionDrawer: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { aircraft, scheduleInspection } = useStore();
  const toast = useToast();
  const [aircraftId, setAircraftId] = useState(() => aircraft[0]?.id ?? '');
  const [programme, setProgramme] = useState('SSID');
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState(() => { const d = new Date(); d.setDate(d.getDate() + 30); return d.toISOString().slice(0, 10); });
  const [assignee, setAssignee] = useState('');
  const [notes, setNotes] = useState('');
  const [err, setErr] = useState('');
  const save = () => {
    if (!aircraftId) return setErr('Choose an aircraft.');
    if (!title.trim()) return setErr('Describe the inspection.');
    if (!dueDate) return setErr('Choose a due date.');
    scheduleInspection({ aircraftId, programme, title: title.trim(), dueDate, assignee: assignee.trim(), notes: notes.trim() });
    toast.push('Inspection scheduled. A work order was opened in Backlog.', 'success');
    onClose();
  };
  return (
    <Drawer title="Schedule Inspection" subtitle="Also opens a work order to track the job" icon={<ClipboardCheck size={20} className="tcyan" />} info="form.insp" onClose={onClose}>
      <Field label="Aircraft" info="form.insp.aircraft">
        <select className="select" value={aircraftId} onChange={e => setAircraftId(e.target.value)}>
          {aircraft.map(a => <option key={a.id} value={a.id}>{a.registration} — {a.model} {a.variant}</option>)}
        </select>
      </Field>
      <Field label="Programme" info="form.insp.prog">
        <select className="select" value={programme} onChange={e => setProgramme(e.target.value)}>
          <option value="SSID">SSID — Supplemental Structural Inspection</option><option value="ASIP">ASIP — Aircraft Structural Integrity Programme</option><option value="CPCP">CPCP — Corrosion Prevention & Control</option><option value="WFD">WFD — Widespread Fatigue Damage assessment</option><option value="RAP">RAP — Repair Assessment Programme</option><option value="Part-26">FAR 26 / EASA Part-26 compliance</option>
        </select>
      </Field>
      <Field label="Inspection" info="form.insp.title"><input className="input" placeholder="e.g. Rear pressure bulkhead detailed inspection" value={title} onChange={e => setTitle(e.target.value)} /></Field>
      <div className="grid-2col" style={{ gap: 12 }}>
        <Field label="Due date" info="form.insp.due"><input className="input" type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} /></Field>
        <Field label="Assigned to" info="form.insp.assignee"><input className="input" placeholder="Engineer name" value={assignee} onChange={e => setAssignee(e.target.value)} /></Field>
      </div>
      <Field label="Notes (optional)" info="form.insp.notes"><textarea className="input" rows={3} value={notes} onChange={e => setNotes(e.target.value)} /></Field>
      <ErrorLine msg={err} />
      <button className="btn primary" style={{ width: '100%', justifyContent: 'center', padding: 12 }} onClick={save}><Check size={16} /> Schedule Inspection</button>
    </Drawer>
  );
};

export const AgeingModule: React.FC = () => {
  const { aircraft, inspections, workOrders, can } = useStore();
  const navigate = useNavigate();
  const [scheduling, setScheduling] = useState(false);
  const canWrite = can('ageing', 'write');
  const aged = aircraft.map(a => ({ ...a, age: new Date().getFullYear() - a.yearOfMfg })).sort((a, b) => b.age - a.age);
  const programs = [
    {
      name: 'Supplemental Structural Inspection Document (SSID)',
      ref: 'JAR 25.571 / FAR 25.571',
      due: aged.filter(a => a.age > 12).length,
      desc: 'Inspection programme derived from fatigue & damage tolerance evaluation. Required for ageing aircraft to find and correct all forms of fatigue damage before they become critical.',
      status: 'active',
    },
    {
      name: 'Aircraft Structural Integrity Programme (ASIP)',
      ref: 'EASA Part-26 / CS-26',
      due: aged.filter(a => a.age > 10).length,
      desc: 'Overarching programme managing the entire structural health of each airframe across its service life — integrating fatigue tracking, damage tolerance, repair assessment and inspection regimes.',
      status: 'active',
    },
    {
      name: 'Corrosion Prevention & Control Programme (CPCP)',
      ref: 'AMC 20-20 / AMC4 CAMO.A.305(g)',
      due: aged.filter(a => a.age > 8).length,
      desc: 'Systematic approach to prevent and control corrosion in primary structure. Limits direct corrosion deterioration and prevents fatigue failures initiated by corrosion. Baseline CPCP established by type certificate holder.',
      status: 'active',
    },
    {
      name: 'FAR 26 / EASA Part-26 Compliance',
      ref: 'Regulation (EU) 2015/640 / 14 CFR Part 26',
      due: aircraft.length,
      desc: 'Additional airworthiness specifications for operations. Mandates operators to revise their AMP to incorporate CPCP, WFD assessment, damage tolerance inspections and structural life limits. CAMO is directly responsible.',
      status: 'mandatory',
    },
    {
      name: 'Widespread Fatigue Damage (WFD) Assessment',
      ref: 'AMC 20-20 / CS 26.370',
      due: aged.filter(a => a.age > 15).length,
      desc: 'Assessment for simultaneous presence of cracks at multiple structural locations. WFD risk increases with repairs on primary load paths (see Structural module). Must demonstrate structure meets fail-safe and residual strength requirements.',
      status: aged.filter(a => a.age > 15).length > 0 ? 'attention' : 'active',
    },
    {
      name: 'Repair Assessment Programme (RAP)',
      ref: 'FAA AC 91-56 / EASA Part-26',
      due: aged.filter(a => a.age > 10).length,
      desc: 'Evaluation of all significant structural repairs for fatigue and damage tolerance compliance. Works in conjunction with the Structural module SFI engine to flag repairs requiring formal DTE/DTI.',
      status: 'active',
    },
  ];
  const statusColor: Record<string, string> = { active: 'var(--green)', mandatory: 'var(--amber)', attention: 'var(--red)' };
  const statusLabel: Record<string, string> = { active: 'Active', mandatory: 'Mandatory', attention: 'Attention Required' };
  return (
    <div>
      <PageHeader eyebrow="Engineering · Compliance" title="Ageing Aircraft & Structural Integrity"
        sub="SSID · ASIP · CPCP · FAR 26 / EASA Part-26 compliance per AMC 20-20 & ICAO requirements." info="age.page"
        actions={<button className="btn primary" disabled={!canWrite} title={canWrite ? '' : 'You lack write access to Ageing Aircraft'} onClick={() => setScheduling(true)}><Plus size={15} /> Schedule Inspection</button>} />
      {scheduling && <ScheduleInspectionDrawer onClose={() => setScheduling(false)} />}
      <div className="grid kpi-grid" style={{ marginBottom: 16 }}>
        <KpiCard label="Oldest Airframe" info="age.kpi.oldest" value={`${aged[0]?.age ?? 0} yrs`} sub={aged[0]?.registration} accent="var(--amber)" icon={<History size={18} />} />
        <KpiCard label="Avg Fleet Age" info="age.kpi.avg" value={`${aged.length ? (aged.reduce((s, a) => s + a.age, 0) / aged.length).toFixed(1) : 0} yrs`} sub="Across fleet" accent="var(--cyan)" icon={<History size={18} />} delay={60} />
        <KpiCard label="Over 15 yrs" info="age.kpi.over15" value={aged.filter(a => a.age > 15).length} sub="Enhanced WFD programme" accent="var(--red)" icon={<AlertTriangle size={18} />} delay={120} />
        <KpiCard label="Active Programmes" info="age.kpi.programs" value={programs.length} sub="Structural compliance" accent="var(--green)" icon={<ShieldCheck size={18} />} delay={180} />
      </div>

      {/* Scheduled inspections: each one is tracked by a work order */}
      <div className="panel fade-up" style={{ marginBottom: 14 }}>
        <PanelHead title="Scheduled Inspections" info="age.scheduled" icon={<ClipboardCheck size={15} className="tcyan" />}
          right={<span className="badge muted">{inspections.length}</span>} />
        {inspections.length === 0
          ? <div className="muted" style={{ padding: '18px 20px', fontSize: 12.5 }}>No inspections scheduled yet. Press Schedule Inspection to add one. It also opens a work order so the job is tracked.</div>
          : <table className="tbl">
              <thead><tr><th>Aircraft</th><th>Programme</th><th>Inspection</th><th>Due</th><th>Assigned to</th><th>Work order</th><th>Status</th></tr></thead>
              <tbody>
                {inspections.map(n => {
                  const ac = aircraft.find(a => a.id === n.aircraftId);
                  const wo = workOrders.find(w => w.id === n.woId);
                  const done = wo?.state === 'closed';
                  const late = !done && new Date(n.dueDate).getTime() < Date.now() - 864e5;
                  return (
                    <tr key={n.id} onClick={() => navigate('/work-orders')} style={{ cursor: 'pointer' }} title="Open the Work Orders board">
                      <td className="num hi">{ac?.registration ?? n.aircraftId}</td>
                      <td><span className="badge muted">{n.programme}</span></td>
                      <td>{n.title}</td>
                      <td className="num muted">{n.dueDate}</td>
                      <td>{n.assignee || 'Unassigned'}</td>
                      <td className="num tcyan">{wo?.wo ?? '—'}</td>
                      <td>{done ? <span className="badge ok">Completed</span> : late ? <span className="badge crit">Overdue</span> : <span className="badge warn">{wo?.state === 'in-progress' ? 'In progress' : 'Scheduled'}</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>}
      </div>

      {/* Compliance programmes — full detail */}
      <div className="panel fade-up" style={{ marginBottom: 14 }}>
        <PanelHead title="Structural Integrity & Ageing Programmes" info="age.programs" icon={<ShieldCheck size={15} className="tgreen" />}
          right={<span className="muted" style={{ fontSize: 11 }}>Per EASA Part-26, AMC 20-20, FAA FAR 26</span>} />
        <div className="col" style={{ padding: '0 0 8px' }}>
          {programs.map((p, i) => (
            <div key={p.name} style={{ padding: '14px 20px', borderBottom: i < programs.length - 1 ? '1px solid var(--line)' : 'none' }}>
              <div className="row between" style={{ marginBottom: 6 }}>
                <div className="row gap-10">
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: statusColor[p.status], flexShrink: 0, marginTop: 5, boxShadow: `0 0 6px ${statusColor[p.status]}` }} />
                  <span className="hi" style={{ fontWeight: 600, fontSize: 13.5 }}>{p.name}</span>
                </div>
                <div className="row gap-10">
                  <span className="badge muted" style={{ fontSize: 9 }}>{p.ref}</span>
                  <span className="badge" style={{ fontSize: 9, color: statusColor[p.status], borderColor: statusColor[p.status], background: 'transparent' }}>{statusLabel[p.status]}</span>
                  <span className="num" style={{ fontSize: 12, color: p.due > 0 ? statusColor[p.status] : 'var(--text-faint)' }}>{p.due} aircraft</span>
                </div>
              </div>
              <div className="muted" style={{ fontSize: 12, lineHeight: 1.6, paddingLeft: 18 }}>{p.desc}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid-2col">
        <div className="panel fade-up">
          <PanelHead title="Fleet by Age" info="age.fleet" icon={<History size={15} className="tamber" />} />
          <div style={{ padding: 18 }}>
            {aged.slice(0, 8).map(a => (
              <div key={a.id} style={{ marginBottom: 13 }}>
                <div className="row between" style={{ fontSize: 12.5, marginBottom: 6 }}>
                  <span className="num hi">{a.registration} <span className="muted">{a.model}</span></span>
                  <div className="row gap-8">
                    {a.age > 15 && <span className="badge aog" style={{ fontSize: 8 }}>WFD review</span>}
                    {a.age > 12 && a.age <= 15 && <span className="badge warn" style={{ fontSize: 8 }}>SSID required</span>}
                    <span className="num">{a.age} yrs</span>
                  </div>
                </div>
                <Bar value={a.age} max={25} color={a.age > 18 ? 'var(--red)' : a.age > 12 ? 'var(--amber)' : 'var(--cyan)'} />
              </div>
            ))}
          </div>
        </div>
        <div className="panel fade-up" style={{ animationDelay: '80ms' }}>
          <PanelHead title="Programme Requirements by Age" info="age.req" icon={<ShieldCheck size={15} className="tgreen" />} />
          <div style={{ padding: 18 }}>
            {[
              { label: '8+ years', prog: 'CPCP baseline required', color: 'var(--cyan)' },
              { label: '10+ years', prog: 'ASIP + RAP initiated', color: 'var(--blue)' },
              { label: '12+ years', prog: 'SSID full compliance', color: 'var(--amber)' },
              { label: '15+ years', prog: 'WFD assessment mandatory', color: 'var(--red)' },
              { label: '20+ years', prog: 'Enhanced structural audit', color: 'var(--red)' },
            ].map(r => (
              <div key={r.label} className="row between" style={{ padding: '9px 0', borderBottom: '1px solid var(--line)', fontSize: 12.5 }}>
                <span className="num" style={{ color: r.color, fontWeight: 600, minWidth: 80 }}>{r.label}</span>
                <span className="muted">{r.prog}</span>
                <span className="num" style={{ color: r.color }}>
                  {aged.filter(a => {
                    const age = a.age;
                    if (r.label === '8+ years') return age >= 8;
                    if (r.label === '10+ years') return age >= 10;
                    if (r.label === '12+ years') return age >= 12;
                    if (r.label === '15+ years') return age >= 15;
                    return age >= 20;
                  }).length} AC
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
