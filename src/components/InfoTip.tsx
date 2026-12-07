import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Info, X } from 'lucide-react';
import { INFO } from '../data/info';

/**
 * InfoTip — the little (i) icon you see next to cards, charts, tables and columns.
 * Click it and a small panel explains, in plain words:
 *   • what the thing is
 *   • what you should be seeing
 *   • where the number comes from
 *
 * Usage:  <InfoTip k="dash.kpi.fleetSize" />
 * The wording lives in src/data/info/*.ts, keyed by the same string.
 *
 * The panel is drawn in a portal (on top of everything), so it is never
 * clipped by a card, a table or a side drawer.
 */
interface Pos { left: number; top?: number; bottom?: number; maxH: number; width: number; }

export const InfoTip: React.FC<{ k: string; size?: number }> = ({ k, size = 13 }) => {
  const entry = INFO[k];
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(false);
  const [pos, setPos] = useState<Pos>({ left: 0, top: 0, maxH: 320, width: 300 });
  const btnRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);

  const place = useCallback(() => {
    const b = btnRef.current;
    if (!b) return;
    const r = b.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const width = Math.min(320, vw - 24);
    const left = Math.max(12, Math.min(r.left + r.width / 2 - width / 2, vw - width - 12));
    const below = vh - r.bottom - 16;
    const above = r.top - 16;
    if (below >= 240 || below >= above) {
      setPos({ left, top: r.bottom + 8, maxH: Math.max(160, Math.min(440, below - 8)), width });
    } else {
      setPos({ left, bottom: vh - r.top + 8, maxH: Math.max(160, Math.min(440, above - 8)), width });
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    place();
    const onDown = (e: Event) => {
      const t = e.target as Node;
      if (btnRef.current?.contains(t) || popRef.current?.contains(t)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    const onScroll = (e: Event) => {
      // scrolling inside the panel itself should not close it
      if (popRef.current && e.target instanceof Node && popRef.current.contains(e.target)) return;
      setOpen(false);
    };
    const onResize = () => setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onResize);
    };
  }, [open, place]);

  if (!entry) {
    // A typo in a key should be easy to spot while building — but never break the page.
    if ((import.meta as any).env?.DEV) console.warn(`[InfoTip] no text for key "${k}"`);
    return null;
  }

  const section = (label: string, text: string) => (
    <div style={{ marginTop: 10 }}>
      <div className="eyebrow" style={{ fontSize: 9, color: 'var(--cyan-dim)', marginBottom: 3 }}>{label}</div>
      <div style={{ fontSize: 12.5, lineHeight: 1.55, color: 'var(--text)' }}>{text}</div>
    </div>
  );

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        aria-label={`More info: ${entry.title}`}
        aria-expanded={open}
        onClick={e => { e.stopPropagation(); e.preventDefault(); setOpen(o => !o); }}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center', verticalAlign: 'middle',
          marginLeft: 6, padding: 2, background: 'none', border: 'none', cursor: 'pointer',
          color: open || hover ? 'var(--cyan)' : 'var(--text-faint)', transition: 'color .12s',
          flexShrink: 0, lineHeight: 0, textTransform: 'none', letterSpacing: 'normal',
        }}>
        <Info size={size} />
      </button>

      {open && createPortal(
        <div
          ref={popRef}
          role="dialog"
          aria-label={entry.title}
          data-infotip=""
          onClick={e => e.stopPropagation()}
          style={{
            position: 'fixed', left: pos.left, top: pos.top, bottom: pos.bottom,
            width: pos.width, maxHeight: pos.maxH, overflowY: 'auto', zIndex: 9999,
            background: 'var(--bg-panel)', border: '1px solid var(--line-bright)',
            borderLeft: '3px solid var(--cyan)', borderRadius: 12,
            boxShadow: '0 24px 60px rgba(0,0,0,.8)', padding: '13px 15px 14px',
            textAlign: 'left', textTransform: 'none', letterSpacing: 'normal', fontWeight: 400,
            cursor: 'default', whiteSpace: 'normal',
          }}>
          <div className="row between" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="hi" style={{ fontSize: 13.5, fontWeight: 700, lineHeight: 1.3 }}>{entry.title}</div>
            <button type="button" aria-label="Close" onClick={() => setOpen(false)}
              className="muted" style={{ display: 'flex', flexShrink: 0, padding: 2, background: 'none', border: 'none', cursor: 'pointer' }}>
              <X size={14} />
            </button>
          </div>
          {section('What it is', entry.what)}
          {entry.see && section('What you should see', entry.see)}
          {entry.how && section('Where it comes from', entry.how)}
          {entry.note && (
            <div className="muted" style={{ fontSize: 11.5, lineHeight: 1.5, marginTop: 10, paddingTop: 9, borderTop: '1px solid var(--line)' }}>
              {entry.note}
            </div>
          )}
        </div>,
        document.body
      )}
    </>
  );
};
