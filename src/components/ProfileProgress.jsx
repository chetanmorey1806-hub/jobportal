import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CircleCheck, CircleDashed } from 'lucide-react';
import { useLang } from '../i18n';
import { celebrate } from '../lib/celebrate';
import ProgressRing from './ProgressRing';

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
  // Reaching 100% while on the profile page earns a small celebration (once per climb, not on every visit).
  const before = useRef(percent);
  useEffect(() => {
    if (!compact && percent === 100 && before.current < 100) celebrate('Profile complete!');
    before.current = percent;
  }, [percent, compact]);
  if (compact && percent === 100) return null;

  if (compact) {
    return (
      <Link to="/profile" className="card pp compact">
        <ProgressRing percent={percent} label={t('pp.label')} size={58} />
        <span className="grow">
          <b>{t('pp.title', { n: percent })}</b>
          <span className="muted">{t('pp.nudge')}</span>
        </span>
        <ArrowRight size={20} />
      </Link>
    );
  }

  return (
    <div className={`card pad pp ${percent === 100 ? 'pp-full' : ''}`}>
      <div className="pp-top">
        <ProgressRing percent={percent} label={t('pp.label')} size={76} />
        <h2>{percent === 100 ? t('pp.done') : t('pp.title', { n: percent })}</h2>
      </div>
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
