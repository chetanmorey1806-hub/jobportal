import { Link } from 'react-router-dom';
import { ArrowRight, CircleCheck, CircleDashed } from 'lucide-react';
import { useLang } from '../i18n';

// Each item counts the same. Name, email and mobile are required at sign-up, so a new account starts above zero.
const ITEMS = [
  ['name', (u) => u.name?.trim()],
  ['email', (u) => u.email],
  ['mobile', (u) => u.mobile],
  ['qualification', (u) => u.qualification],
  ['passoutYear', (u) => u.passoutYear],
  ['college', (u) => u.college?.trim()],
  ['city', (u) => u.city?.trim()],
  ['skills', (u) => u.skills?.trim()],
  ['resume', (u) => u.resume],
];

export function profileScore(u) {
  const missing = ITEMS.filter(([, has]) => !has(u)).map(([k]) => k);
  return { percent: Math.round(((ITEMS.length - missing.length) / ITEMS.length) * 100), missing };
}

// compact: one-line card for the home page that links to the profile.
export default function ProfileProgress({ user, compact = false }) {
  const { t } = useLang();
  const { percent, missing } = profileScore(user);
  if (compact && percent === 100) return null;

  const bar = (
    <div className="ready big pp-bar">
      <span className="bar" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={t('pp.label')}>
        <i style={{ width: `${percent}%`, background: percent < 50 ? '#d97706' : undefined }} />
      </span>
      {percent}%
    </div>
  );

  if (compact) {
    return (
      <Link to="/profile" className="card pp compact">
        <span className="grow">
          <b>{t('pp.title', { n: percent })}</b>
          {bar}
          <span className="muted">{t('pp.nudge')}</span>
        </span>
        <ArrowRight size={20} />
      </Link>
    );
  }

  return (
    <div className="card pad pp">
      <h2>{percent === 100 ? t('pp.done') : t('pp.title', { n: percent })}</h2>
      {bar}
      {missing.length > 0 && (
        <>
          <p className="muted">{t('pp.add')}</p>
          <ul className="pp-list">
            {ITEMS.map(([k]) => (
              <li key={k} className={missing.includes(k) ? '' : 'ok'}>
                {missing.includes(k) ? <CircleDashed size={16} /> : <CircleCheck size={16} />}
                {t(`pp.f.${k}`)}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
