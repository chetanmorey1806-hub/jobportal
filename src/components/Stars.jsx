import { useId, useState } from 'react';
import { Star } from 'lucide-react';

const WORDS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

// Read-only stars. value can be a decimal (4.3 shows the 5th star partly filled).
export function Stars({ value = 0, size = 16, label = true }) {
  return (
    <span className="stars" role={label ? 'img' : undefined} aria-label={label ? `${value} out of 5 stars` : undefined} aria-hidden={label ? undefined : true}>
      {[1, 2, 3, 4, 5].map((n) => {
        const fill = Math.max(0, Math.min(1, value - n + 1));
        return (
          <span className="star" key={n} style={{ width: size, height: size }}>
            <Star size={size} className="star-bg" />
            <span className="star-fill" style={{ width: `${fill * 100}%` }}><Star size={size} /></span>
          </span>
        );
      })}
    </span>
  );
}

// 1 to 5 star picker. Native radio buttons, so arrow keys and screen readers work.
export function StarPicker({ value, onChange, size = 34 }) {
  const name = useId();
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <fieldset className="star-pick">
      <legend>Your rating</legend>
      <div className="star-row" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className={n <= shown ? 'on' : ''} onMouseEnter={() => setHover(n)}>
            <input type="radio" name={name} value={n} checked={value === n} onChange={() => onChange(n)} />
            <Star size={size} aria-hidden="true" />
            <span className="sr-only">{n} {n === 1 ? 'star' : 'stars'}, {WORDS[n]}</span>
          </label>
        ))}
        <span className="star-word" aria-hidden="true">{WORDS[shown] || 'Tap a star'}</span>
      </div>
    </fieldset>
  );
}

export function ReviewCard({ r }) {
  const when = new Date(r.updated_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  return (
    <article className="card review-card">
      <Stars value={r.rating} size={16} />
      <p className="review-text">“{r.comment}”</p>
      <footer>
        <span className="review-avatar" aria-hidden="true">{r.name.trim()[0]?.toUpperCase()}</span>
        <span><b>{r.name}</b><small>{[r.city, when].filter(Boolean).join(' · ')}</small></span>
      </footer>
    </article>
  );
}
