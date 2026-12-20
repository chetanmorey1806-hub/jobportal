// Small touch effects shared by every page, set up once from main.jsx:
// a ripple where a button is pressed, and a soft light that follows the mouse over cards.
// Nothing runs for people who ask their device for less motion.
let done = false;

export function installMotion() {
  if (done || typeof window === 'undefined') return;
  done = true;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.addEventListener('pointerdown', (e) => {
    if (calm.matches || e.button > 0) return;
    const btn = e.target.closest('.btn, .icon-btn, .chip, .tabs button');
    if (!btn || btn.disabled) return;
    const r = btn.getBoundingClientRect();
    const size = Math.max(r.width, r.height) * 2;
    const dot = document.createElement('span');
    dot.className = 'ripple';
    dot.setAttribute('aria-hidden', 'true');
    dot.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    btn.classList.add('has-ripple');
    btn.appendChild(dot);
    dot.addEventListener('animationend', () => dot.remove(), { once: true });
  }, { passive: true });

  if (!window.matchMedia('(hover: hover)').matches) return;
  let frame = 0;
  document.addEventListener('pointermove', (e) => {
    if (frame || calm.matches) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const card = e.target.closest?.('main .card, main .govt-card, main .topic');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  }, { passive: true });
}
