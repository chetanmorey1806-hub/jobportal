import { useEffect } from 'react';

// Cards and sections glide in as they scroll into view, on every page.
// Things already on screen when the page opens are left alone, so nothing flashes.
const PICK = 'main .card, main .cat, main .sec-head, main .govt-card, main .topic, main .banner, main .slider, main .stat-card';

export function useReveal(key) {
  useEffect(() => {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const main = document.querySelector('main');
    if (!main) return undefined;

    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('rv-in');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });

    const seen = new WeakSet();
    const scan = () => {
      main.querySelectorAll(PICK).forEach((el) => {
        if (seen.has(el) || el.closest('dialog')) return;
        seen.add(el);
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) return; // already visible
        const i = [...el.parentElement.children].indexOf(el);
        el.style.setProperty('--rv-d', `${Math.min(i % 4, 3) * 70}ms`);
        el.classList.add('rv');
        io.observe(el);
      });
    };
    scan();
    // Lists that load later (jobs, students) get the same treatment.
    const mo = new MutationObserver(() => requestAnimationFrame(scan));
    mo.observe(main, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, [key]);
}
