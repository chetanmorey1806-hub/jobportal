import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

// Thin reading-progress line under the header, and a "back to top" button after a long scroll.
export default function ScrollExtras() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let ticking = false;
    const read = () => {
      ticking = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      document.documentElement.style.setProperty('--scroll-p', max > 0 ? Math.min(window.scrollY / max, 1) : 0);
      setShow(window.scrollY > 700);
    };
    const on = () => { if (!ticking) { ticking = true; requestAnimationFrame(read); } };
    read();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); };
  }, []);

  const up = () => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
    document.getElementById('main')?.focus({ preventScroll: true });
  };

  return (
    <>
      <div className="scroll-progress" aria-hidden="true" />
      <button type="button" className={`to-top ${show ? 'on' : ''}`} onClick={up} aria-label="Back to top" tabIndex={show ? 0 : -1}>
        <ArrowUp size={20} strokeWidth={2.4} />
      </button>
    </>
  );
}
