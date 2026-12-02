import { useEffect, useState } from 'react';

// 'down' while the page is scrolling down (after the first screenful), 'up' otherwise.
// Used to tuck the phone bottom bar away while reading and bring it back on the way up.
export function useScrollDir() {
  const [state, setState] = useState({ dir: 'up', top: true });
  useEffect(() => {
    let last = window.scrollY;
    let ticking = false;
    const read = () => {
      ticking = false;
      const y = window.scrollY;
      const atEnd = window.innerHeight + y >= document.documentElement.scrollHeight - 4;
      if (Math.abs(y - last) < 8 && !atEnd) return;
      const dir = y > last && y > 120 && !atEnd ? 'down' : 'up';
      setState((s) => (s.dir === dir && s.top === y < 4 ? s : { dir, top: y < 4 }));
      last = y;
    };
    const on = () => { if (!ticking) { ticking = true; requestAnimationFrame(read); } };
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return state;
}
