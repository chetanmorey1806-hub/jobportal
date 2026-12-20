import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BookOpenCheck, FileText, Landmark, Search, X } from 'lucide-react';

// First visit only: three quick stops that light up the main features. Saved once seen or skipped.
const KEY = 'jn-tour-done';
const STEPS = [
  { icon: Search, title: 'Search any job', text: 'Type a job, skill or company. Or tap the mic and just say it.', targets: ['.hero .search'] },
  { icon: Landmark, title: 'Government jobs', text: 'MPSC, Police Bharti, SSC, Bank and Railway, with official links only.',
    targets: ['.top-nav a[href="/govt-jobs"]', '.bottom-nav a[href="/govt-jobs"]', '.quick a[href="/govt-jobs"]'] },
  { icon: FileText, title: 'Free resume builder', text: 'Fill a short form and download a clean PDF resume in minutes.',
    targets: ['.top-nav a[href="/resume"]', '.quick a[href="/resume"]', '.feature-row a[href="/resume"]'] },
];

const seen = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return true; } };
const visible = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
const find = (targets) => targets.map((s) => document.querySelector(s)).find((el) => el && visible(el));

export default function WelcomeTour() {
  const [step, setStep] = useState(-1);
  const [box, setBox] = useState(null);
  const nextBtn = useRef(null);

  // Start after the opening splash has gone.
  useEffect(() => {
    if (seen()) return undefined;
    let timer;
    const wait = () => { timer = setTimeout(() => (document.getElementById('splash') ? wait() : setStep(0)), document.getElementById('splash') ? 300 : 700); };
    wait();
    return () => clearTimeout(timer);
  }, []);

  const measure = useCallback(() => {
    const el = step >= 0 && find(STEPS[step].targets);
    if (!el) { setBox(null); return; }
    const r = el.getBoundingClientRect();
    setBox({ x: r.left - 8, y: r.top - 8, w: r.width + 16, h: r.height + 16 });
  }, [step]);

  useLayoutEffect(() => {
    if (step < 0) return undefined;
    document.documentElement.classList.remove('nav-tucked');
    const el = find(STEPS[step].targets);
    if (el) {
      const r = el.getBoundingClientRect();
      if (r.top < 70 || r.bottom > window.innerHeight - 90) el.scrollIntoView({ block: 'center' });
    }
    measure();
    nextBtn.current?.focus({ preventScroll: true });
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, { passive: true });
    return () => { window.removeEventListener('resize', measure); window.removeEventListener('scroll', measure); };
  }, [step, measure]);

  const close = useCallback(() => {
    try { localStorage.setItem(KEY, '1'); } catch { /* private mode */ }
    setStep(-1);
  }, []);
  useEffect(() => {
    if (step < 0) return undefined;
    const key = (e) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [step, close]);

  if (step < 0) return null;
  const s = STEPS[step];
  const last = step === STEPS.length - 1;
  const Icon = s.icon;
  // Card sits below the lit area, or above it when there is no room.
  const below = !box || box.y + box.h + 210 < window.innerHeight;
  const cardTop = !box ? '50%' : below ? box.y + box.h + 14 : Math.max(12, box.y - 14);
  const cardLeft = box ? Math.min(Math.max(12, box.x), window.innerWidth - Math.min(340, window.innerWidth - 24) - 12) : '50%';

  return (
    <div className="tour" role="dialog" aria-modal="true" aria-labelledby="tour-t" aria-describedby="tour-d">
      <div className="tour-shade" onClick={close} style={box ? { clipPath: `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${box.x}px ${box.y}px, ${box.x}px ${box.y + box.h}px, ${box.x + box.w}px ${box.y + box.h}px, ${box.x + box.w}px ${box.y}px, ${box.x}px ${box.y}px)` } : undefined} />
      {box && <div className="tour-spot" style={{ left: box.x, top: box.y, width: box.w, height: box.h }} />}
      <div className={`tour-card ${below ? '' : 'above'} ${box ? '' : 'center'}`} key={step} style={{ top: cardTop, left: cardLeft }}>
        <button type="button" className="tour-x" onClick={close} aria-label="Skip tour"><X size={18} /></button>
        <span className="tour-ic"><Icon size={22} /></span>
        <h2 id="tour-t">{s.title}</h2>
        <p id="tour-d">{s.text}</p>
        <div className="tour-foot">
          <span className="tour-dots" aria-label={`Step ${step + 1} of ${STEPS.length}`}>
            {STEPS.map((_, i) => <i key={i} className={i === step ? 'on' : ''} />)}
          </span>
          {step > 0 && <button type="button" className="btn ghost small" onClick={() => setStep(step - 1)}>Back</button>}
          <button type="button" ref={nextBtn} className="btn small" onClick={() => (last ? close() : setStep(step + 1))}>
            {last ? <><BookOpenCheck size={17} />Let's go</> : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
}
