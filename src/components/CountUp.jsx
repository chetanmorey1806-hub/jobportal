import { useEffect, useRef, useState } from 'react';

const still = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// A number that counts up from 0 when it first comes into view.
export default function CountUp({ value, duration = 1100, suffix = '' }) {
  const target = Number(value) || 0;
  const dec = Number.isInteger(target) ? 0 : 1; // 4.3 stays 4.3
  const [n, setN] = useState(still() ? target : 0);
  const ref = useRef(null);
  const done = useRef(false);

  useEffect(() => {
    if (still() || !ref.current) { setN(target); return undefined; }
    let raf = 0;
    const run = () => {
      const start = performance.now();
      const from = done.current ? n : 0;
      const tick = (now) => {
        const p = Math.min(1, (now - start) / duration);
        setN(Math.round((from + (target - from) * (1 - (1 - p) ** 3)) * 10 ** dec) / 10 ** dec);
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      done.current = true;
    };
    if (done.current) { run(); return () => cancelAnimationFrame(raf); }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); run(); } });
    io.observe(ref.current);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, duration]);

  return <span ref={ref}>{n.toLocaleString('en-IN', { minimumFractionDigits: dec, maximumFractionDigits: dec })}{suffix}</span>;
}
