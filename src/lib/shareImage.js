// Draws a job as a tall picture (1080 x 1920, WhatsApp Status / Instagram Story size) and returns a PNG file.
const W = 1080;
const H = 1920;
const FONT = "'Bricolage Grotesque Variable', 'Noto Sans Variable', system-ui, sans-serif";
const BODY = "'Noto Sans Variable', system-ui, sans-serif";

const loadImage = (src) => new Promise((ok) => {
  const img = new Image();
  img.onload = () => ok(img);
  img.onerror = () => ok(null);
  img.src = src;
});

function round(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

// Splits text into lines that fit, at most `max` lines (the last one ends in …).
function wrap(ctx, text, width, max) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width <= width) { line = test; continue; }
    if (line) lines.push(line);
    line = w;
    if (lines.length === max) break;
  }
  if (lines.length < max && line) lines.push(line);
  if (lines.length === max && words.join(' ') !== lines.join(' ')) {
    let last = lines[max - 1];
    while (last && ctx.measureText(`${last}…`).width > width) last = last.slice(0, -1);
    lines[max - 1] = `${last.trimEnd()}…`;
  }
  return lines;
}

const initials = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';

export async function jobImage(job, brand = 'JobNexa24') {
  await document.fonts?.ready;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Background: deep navy with soft glows, like the app's hero.
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#050f3d');
  bg.addColorStop(0.55, '#0d2a8a');
  bg.addColorStop(1, '#1d4fd7');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  const glow = (x, y, r, c) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, 'transparent'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
  glow(W * 0.9, 120, 620, 'rgb(61 107 255 / .55)');
  glow(80, H - 200, 560, 'rgb(255 181 46 / .22)');
  glow(W, H * 0.55, 420, 'rgb(139 92 246 / .35)');

  // Brand row
  const logo = await loadImage('/logo.png');
  if (logo) { ctx.filter = 'brightness(2.4) saturate(1.3)'; ctx.drawImage(logo, 90, 110, 64, 80); ctx.filter = 'none'; }
  ctx.fillStyle = '#fff';
  ctx.font = `800 54px ${FONT}`;
  ctx.textBaseline = 'middle';
  ctx.fillText(brand, logo ? 172 : 90, 152);

  // "We're hiring" pill
  ctx.font = `700 34px ${BODY}`;
  const pill = '● Hiring now';
  const pw = ctx.measureText(pill).width + 64;
  round(ctx, 90, 300, pw, 74, 37);
  ctx.fillStyle = 'rgb(255 255 255 / .12)';
  ctx.fill();
  ctx.strokeStyle = 'rgb(255 255 255 / .25)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#6ee7b7';
  ctx.fillText(pill, 122, 338);

  // White card with the job
  const cx = 70;
  const cy = 450;
  const cw = W - 140;
  const ch = 1060;
  ctx.save();
  ctx.shadowColor = 'rgb(0 0 0 / .35)';
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 24;
  round(ctx, cx, cy, cw, ch, 48);
  ctx.fillStyle = '#fff';
  ctx.fill();
  ctx.restore();

  // Company badge
  round(ctx, cx + 60, cy + 64, 130, 130, 32);
  const badge = ctx.createLinearGradient(cx + 60, cy + 64, cx + 190, cy + 194);
  badge.addColorStop(0, '#1d4fd7');
  badge.addColorStop(1, '#5b5cf0');
  ctx.fillStyle = badge;
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `800 52px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(initials(job.company), cx + 125, cy + 130);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#565d78';
  ctx.font = `600 40px ${BODY}`;
  wrap(ctx, job.company || '', cw - 290, 2).forEach((l, i) => ctx.fillText(l, cx + 220, cy + (i ? 160 : 108)));

  // Title
  ctx.fillStyle = '#0d1b4c';
  ctx.font = `800 78px ${FONT}`;
  const title = wrap(ctx, job.title || '', cw - 120, 3);
  title.forEach((l, i) => ctx.fillText(l, cx + 60, cy + 300 + i * 92));
  let y = cy + 300 + title.length * 92 + 40;

  // Fact rows
  const facts = [
    ['📍', job.place || job.city],
    ['💰', job.salary && job.salary.replace(/([\d,.]+) – \1\b/, '$1')], // "4,50,000 – 4,50,000" → "4,50,000"
    ['💼', [job.type, job.mode && job.mode !== 'On-site' ? job.mode : ''].filter(Boolean).join(' · ')],
    ['🎓', job.entry ? 'Freshers can apply' : ''],
  ].filter(([, v]) => v);
  ctx.font = `600 42px ${BODY}`;
  for (const [icon, text] of facts.slice(0, 4)) {
    if (y > cy + ch - 60) break;
    round(ctx, cx + 60, y - 44, cw - 120, 88, 22);
    ctx.fillStyle = '#f0f3fb';
    ctx.fill();
    ctx.fillStyle = '#151b33';
    ctx.fillText(`${icon}  ${wrap(ctx, text, cw - 240, 1)[0]}`, cx + 90, y);
    y += 104;
  }

  // Call to action
  const by = 1600;
  round(ctx, 90, by, W - 180, 130, 65);
  const cta = ctx.createLinearGradient(90, by, W - 90, by + 130);
  cta.addColorStop(0, '#ffb52e');
  cta.addColorStop(1, '#ff8a3d');
  ctx.fillStyle = cta;
  ctx.fill();
  ctx.fillStyle = '#0d1b4c';
  ctx.font = `800 50px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(`Apply free on ${brand}`, W / 2, by + 66);
  ctx.fillStyle = 'rgb(255 255 255 / .85)';
  ctx.font = `600 36px ${BODY}`;
  ctx.fillText(window.location.host, W / 2, by + 200);
  ctx.textAlign = 'left';

  const blob = await new Promise((ok) => canvas.toBlob(ok, 'image/png'));
  const slug = (job.title || 'job').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  return new File([blob], `${brand}-${slug}.png`, { type: 'image/png' });
}
