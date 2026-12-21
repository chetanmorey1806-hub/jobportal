import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BellRing, BriefcaseBusiness, CalendarClock, CircleCheckBig, MessageSquareText, Smartphone } from 'lucide-react';
import Input from '../components/Input';
import { useAuth } from '../context/AuthContext';
import { getPrefs, listNotifications, markNotificationsRead, savePrefs } from '../lib/api';
import { pushState, turnOffPush, turnOnPush } from '../lib/push';
import { JOB_CATEGORIES } from './employer/JobForm';
import Skeleton from '../components/Skeleton';

const ICONS = { job: BriefcaseBusiness, status: CircleCheckBig, reminder: CalendarClock, message: MessageSquareText };
const LEVELS = [['any', 'All jobs'], ['fresher', 'Fresher jobs'], ['experienced', 'Experienced jobs']];
const when = (iso) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });
const toCities = (text) => [...new Set(text.split(',').map((c) => c.trim().slice(0, 35)).filter(Boolean))].slice(0, 10);

const PUSH_TEXT = {
  on: 'On for this device.',
  off: 'Get news on this device even when the app is closed.',
  blocked: 'Blocked in your browser. Allow notifications for this site in the browser settings, then open this page again.',
  install: 'On iPhone, tap Share, then “Add to Home Screen”. Open JobNexa24 from there to turn this on.',
  unsupported: 'This browser cannot show notifications. You still get them here and by email.',
};

function PhoneCard() {
  const { notify } = useAuth();
  const [state, setState] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { pushState().then(setState).catch(() => setState('unsupported')); }, []);
  const flip = async () => {
    setBusy(true);
    try { await (state === 'on' ? turnOffPush() : turnOnPush()); } catch (e) { notify(e.message); }
    setState(await pushState().catch(() => 'unsupported'));
    setBusy(false);
  };
  if (!state) return null;
  return (
    <section className="card nt-phone">
      <span className="nt-ic"><Smartphone size={22} /></span>
      <div><h2>Phone notifications</h2><p>{PUSH_TEXT[state]}</p></div>
      {(state === 'on' || state === 'off') && (
        <button type="button" className={state === 'on' ? 'btn ghost' : 'btn'} disabled={busy} onClick={flip}>{busy ? 'Please wait…' : state === 'on' ? 'Turn off' : 'Turn on'}</button>
      )}
    </section>
  );
}

function AlertForm({ user, prefs }) {
  const { notify } = useAuth();
  const [f, setF] = useState(() => ({
    on: prefs?.alerts_on ?? true,
    cities: (prefs ? prefs.cities : [user.city].filter(Boolean)).join(', '),
    categories: prefs?.categories || [],
    level: prefs?.level || 'any',
    email: prefs?.email_on ?? true,
  }));
  const [isNew, setIsNew] = useState(!prefs);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const flip = (c) => setF({ ...f, categories: f.categories.includes(c) ? f.categories.filter((x) => x !== c) : [...f.categories, c] });

  const save = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    const cities = toCities(f.cities);
    try {
      await savePrefs(user.id, { alerts_on: f.on, cities, categories: f.categories, level: f.level, email_on: f.email });
      setF((now) => ({ ...now, cities: cities.join(', ') }));
      setIsNew(false);
      notify('Your settings are saved.');
    } catch (err) { setError(err.message); }
    setBusy(false);
  };

  return (
    <form className="card pad nt-form" onSubmit={save} noValidate>
      <h2>Job alert</h2>
      <p className="muted">We tell you when a company posts a matching job on JobNexa24.</p>
      <label className="nt-check"><input type="checkbox" checked={f.on} onChange={(e) => setF({ ...f, on: e.target.checked })} /><span><b>Send me job alerts</b></span></label>
      {f.on && (
        <>
          <Input label="Cities" placeholder="For example: Pune, Nagpur" maxLength={350} hint="Separate with commas. Leave empty for all cities. Work from home jobs are always included."
            value={f.cities} onChange={(e) => setF({ ...f, cities: e.target.value })} />
          <fieldset className="nt-set">
            <legend>Experience</legend>
            <div className="nt-chips">
              {LEVELS.map(([v, text]) => (
                <label key={v} className={f.level === v ? 'on' : ''}><input type="radio" name="nt-level" checked={f.level === v} onChange={() => setF({ ...f, level: v })} />{text}</label>
              ))}
            </div>
          </fieldset>
          <fieldset className="nt-set">
            <legend>Fields <small>(choose none for all)</small></legend>
            <div className="nt-chips">
              {JOB_CATEGORIES.map((c) => (
                <label key={c} className={f.categories.includes(c) ? 'on' : ''}><input type="checkbox" checked={f.categories.includes(c)} onChange={() => flip(c)} />{c}</label>
              ))}
            </div>
          </fieldset>
        </>
      )}
      <label className="nt-check">
        <input type="checkbox" checked={f.email} onChange={(e) => setF({ ...f, email: e.target.checked })} />
        <span><b>Also send by email</b><small>Application updates, interview reminders and job alerts</small></span>
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn" disabled={busy}>{busy ? 'Saving…' : isNew ? 'Set job alert' : 'Save'}</button>
    </form>
  );
}

export default function Notifications() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [fail, setFail] = useState(false);

  useEffect(() => {
    let alive = true;
    Promise.all([listNotifications(user.id), getPrefs(user.id)]).then(([list, prefs]) => {
      if (!alive) return;
      setData({ list, prefs });
      if (list.some((n) => !n.read_at)) markNotificationsRead().catch(() => {});
    }).catch(() => alive && setFail(true));
    return () => { alive = false; };
  }, [user.id]);

  return (
    <>
      <div className="band"><div className="wrap narrow"><h1>Notifications</h1><p>Job alerts, application updates and interview reminders</p></div></div>
      <div className="wrap narrow lift nt-page">
        {fail ? <p className="notice">Notifications could not be loaded. Please try again later.</p>
          : !data ? <Skeleton label="Loading notifications" count={3} /> : (
            <>
              <PhoneCard />
              {data.list.length > 0 ? (
                <ul className="card nt-list">
                  {data.list.map((n) => {
                    const Icon = ICONS[n.kind] || BellRing;
                    return (
                      <li key={n.id}>
                        <Link to={n.url} className={n.read_at ? '' : 'new'}>
                          <span className={`nt-ic ${n.kind}`}><Icon size={20} /></span>
                          <span><b>{n.title}</b><span>{n.body}</span><small>{when(n.created_at)}{!n.read_at && <em>New</em>}</small></span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ) : <p className="muted">No notifications yet. Set a job alert below to get the first one.</p>}
              <AlertForm user={user} prefs={data.prefs} />
            </>
          )}
      </div>
    </>
  );
}
