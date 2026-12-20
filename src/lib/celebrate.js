// Confetti and a big tick after a job application goes through.
// Draws on a throwaway canvas that removes itself; skipped for people who ask for less motion.
import { buzz } from './haptic';

const COLORS = ['#1d4fd7', '#5b5cf0', '#ffb52e', '#ff8a3d', '#34d399', '#f472b6'];

export function celebrate(text = 'Applied!') {
  buzz('success');
  if (typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const tick = document.createElement('div');
  tick.className = 'celebrate-tick';
  tick.setAttribute('aria-hidden', 'true');
  tick.innerHTML = '<svg viewBox="0 0 52 52" width="52" height="52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg><b></b>';
  tick.querySelector('b').textContent = text;
  document.body.appendChild(tick);
  setTimeout(() => tick.remove(), 1700);

  const canvas = document.createElement('canvas');
  canvas.className = 'confetti-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  // Two bursts from the lower corners, angled toward the middle.
  const bits = [];
  const count = w < 640 ? 70 : 120;
  for (let i = 0; i < count; i += 1) {
    const left = i % 2 === 0;
    const angle = (left ? -60 : -120) + (Math.random() * 40 - 20);
    const speed = 9 + Math.random() * 9;
    bits.push({
      x: left ? 0 : w,
      y: h * 0.75,
      vx: Math.cos((angle * Math.PI) / 180) * speed,
      vy: Math.sin((angle * Math.PI) / 180) * speed,
      size: 6 + Math.random() * 6,
      rot: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.3,
      color: COLORS[i % COLORS.length],
      round: Math.random() < 0.3,
    });
  }

  const start = performance.now();
  const frame = (now) => {
    const t = now - start;
    ctx.clearRect(0, 0, w, h);
    ctx.globalAlpha = t > 1800 ? Math.max(0, 1 - (t - 1800) / 700) : 1;
    bits.forEach((b) => {
      b.vx *= 0.985;
      b.vy = b.vy * 0.985 + 0.32;
      b.x += b.vx;
      b.y += b.vy;
      b.rot += b.spin;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot);
      ctx.fillStyle = b.color;
      if (b.round) { ctx.beginPath(); ctx.arc(0, 0, b.size / 2.4, 0, Math.PI * 2); ctx.fill(); }
      else ctx.fillRect(-b.size / 2, -b.size / 4, b.size, b.size / 2);
      ctx.restore();
    });
    if (t < 2500) requestAnimationFrame(frame);
    else canvas.remove();
  };
  requestAnimationFrame(frame);
}
