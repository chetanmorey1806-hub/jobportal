import CountUp from './CountUp';

// Round progress meter that fills up when it appears. Amber under 50%, blue after, green when complete.
const R = 26;
const C = 2 * Math.PI * R;

export default function ProgressRing({ percent, label, size = 64 }) {
  const tone = percent >= 100 ? 'done' : percent < 50 ? 'low' : 'mid';
  return (
    <span className={`ring ring-${tone}`} role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={label}
      style={{ width: size, height: size, '--ring-c': C, '--ring-off': C * (1 - Math.min(percent, 100) / 100) }}>
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <linearGradient id={`ring-g-${tone}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" className="ring-s1" /><stop offset="1" className="ring-s2" />
          </linearGradient>
        </defs>
        <circle className="ring-track" cx="32" cy="32" r={R} />
        <circle className="ring-fill" cx="32" cy="32" r={R} stroke={`url(#ring-g-${tone})`} />
      </svg>
      <b aria-hidden="true"><CountUp value={percent} suffix="%" duration={1000} /></b>
    </span>
  );
}
