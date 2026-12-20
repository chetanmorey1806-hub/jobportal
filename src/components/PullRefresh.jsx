import { useEffect, useRef, useState } from 'react';
import { buzz } from '../lib/haptic';

// Phones: pull down at the top of the page to reload. Turns off the browser's own reload-on-pull
// while this page is open so the two don't fight.
const LIMIT = 90;
const READY = 64;

export default function PullRefresh({ onRefresh }) {
  const [pull, setPull] = useState(0);
  const [busy, setBusy] = useState(false);
  const start = useRef(null);
  const passed = useRef(false);
  const amount = useRef(0);
  const set = (d) => { amount.current = d; setPull(d); };

  useEffect(() => {
    if (!window.matchMedia('(pointer: coarse)').matches) return undefined;
    const root = document.documentElement;
    root.classList.add('ptr-page');
    const down = (e) => {
      if (busy || window.scrollY > 0 || e.touches.length > 1 || e.target.closest?.('dialog, .drawer, select, .recent-row')) { start.current = null; return; }
      start.current = e.touches[0].clientY;
      passed.current = false;
    };
    const move = (e) => {
      if (start.current == null) return;
      const dy = e.touches[0].clientY - start.current;
      if (dy <= 0 || window.scrollY > 0) { set(0); return; }
      const d = Math.min(LIMIT, dy * 0.5);
      if (d >= READY && !passed.current) { passed.current = true; buzz('tap'); }
      if (d < READY) passed.current = false;
      set(d);
    };
    const up = () => {
      if (start.current == null) return;
      start.current = null;
      if (amount.current < READY) { set(0); return; }
      set(READY);
      setBusy(true);
      Promise.resolve(onRefresh()).finally(() => { setBusy(false); set(0); });
    };
    window.addEventListener('touchstart', down, { passive: true });
    window.addEventListener('touchmove', move, { passive: true });
    window.addEventListener('touchend', up);
    window.addEventListener('touchcancel', up);
    return () => {
      root.classList.remove('ptr-page');
      window.removeEventListener('touchstart', down);
      window.removeEventListener('touchmove', move);
      window.removeEventListener('touchend', up);
      window.removeEventListener('touchcancel', up);
    };
  }, [busy, onRefresh]);

  const shown = busy ? READY : pull;
  return (
    <div className={`ptr ${busy ? 'busy' : ''} ${shown >= READY ? 'ready' : ''}`} aria-hidden={!busy}
      style={{ '--ptr': `${shown}px`, '--ptr-p': Math.min(1, shown / READY) }}>
      <span className="ptr-ball"><img src="/logo.png" alt="" width="18" height="22" /></span>
      {busy && <span className="sr" role="status">Refreshing jobs…</span>}
    </div>
  );
}
