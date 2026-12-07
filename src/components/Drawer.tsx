import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { InfoTip } from './InfoTip';

/** A panel that slides in from the right side of the screen. Click outside it, press Esc, or press X to close. */
export const Drawer: React.FC<{
  title: string; subtitle?: React.ReactNode; icon?: React.ReactNode; info?: string;
  onClose: () => void; children: React.ReactNode; width?: number;
}> = ({ title, subtitle, icon, info, onClose, children, width = 480 }) => {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);
  return (
    <>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.6)', zIndex: 50, backdropFilter: 'blur(3px)' }} />
      <div className="fade-up" style={{ position: 'fixed', top: 0, right: 0, height: '100vh', width: `min(${width}px,94vw)`, background: 'var(--bg-panel)', borderLeft: '1px solid var(--line-bright)', zIndex: 51, overflowY: 'auto', boxShadow: '-20px 0 60px rgba(0,0,0,.6)' }}>
        <div className="row between" style={{ padding: '18px 22px', borderBottom: '1px solid var(--line)', position: 'sticky', top: 0, background: 'var(--bg-panel)', zIndex: 2 }}>
          <div className="row gap-12">
            {icon && <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--bg-elevated)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>{icon}</div>}
            <div>
              <div className="hi" style={{ fontSize: 17, fontWeight: 700 }}>{title}{info && <InfoTip k={info} size={14} />}</div>
              {subtitle && <div className="muted" style={{ fontSize: 12.5 }}>{subtitle}</div>}
            </div>
          </div>
          <button className="btn ghost sm" onClick={onClose} style={{ padding: 8 }} aria-label="Close"><X size={16} /></button>
        </div>
        <div style={{ padding: 22 }}>{children}</div>
      </div>
    </>
  );
};

/** A label above an input, with an optional (i) explanation. */
export const Field: React.FC<{ label: string; children: React.ReactNode; info?: string }> = ({ label, children, info }) => (
  <div style={{ marginBottom: 14 }}>
    <div className="eyebrow" style={{ marginBottom: 8, display: 'flex', alignItems: 'center' }}>{label}{info && <InfoTip k={info} size={12} />}</div>
    {children}
  </div>
);

/** A read-only label/value pair used in detail panels. */
export const Fact: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div>
    <div className="eyebrow" style={{ fontSize: 9, marginBottom: 4 }}>{label}</div>
    <div className="hi" style={{ fontSize: 13.5 }}>{children}</div>
  </div>
);

export const ErrorLine: React.FC<{ msg: string }> = ({ msg }) =>
  msg ? <div className="tred" style={{ fontSize: 12.5, marginBottom: 12 }}>{msg}</div> : null;
