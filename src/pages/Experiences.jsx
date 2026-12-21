import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { Building2, CalendarDays, Layers, LogIn, MapPin, MessagesSquare, PenLine, Search, Trash2 } from 'lucide-react';
import Dialog from '../components/Dialog';
import Input from '../components/Input';
import Skeleton from '../components/Skeleton';
import { useAuth } from '../context/AuthContext';
import { deleteMyExperience, myExperiences, publicExperiences, saveExperience } from '../lib/api';

const PAGE = 12;
export const RESULTS = { selected: 'Selected', rejected: 'Not selected', waiting: 'Waiting for result', not_said: 'Did not say' };
export const LEVELS = { 1: 'Easy', 2: 'Medium', 3: 'Hard' };
const STATUS = { pending: 'Waiting for review', approved: 'Published', rejected: 'Not published' };
const month = (d) => (d ? new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : '');
const thisMonth = () => new Date().toLocaleDateString('en-CA').slice(0, 7);
const EMPTY = { company: '', role: '', city: '', month: '', rounds: '2', result: 'waiting', difficulty: '2', questions: '', tips: '', showName: false };

function check(f) {
  const e = {};
  if (f.company.trim().length < 2) e.company = 'Enter the company name.';
  if (f.role.trim().length < 2) e.role = 'Enter the job role.';
  if (f.month && f.month > thisMonth()) e.month = 'This month has not come yet.';
  if (f.questions.trim().length < 30) e.questions = 'Write at least 30 characters: the rounds and the questions they asked.';
  return e;
}

function ShareForm({ start, onClose, onSaved }) {
  const { notify } = useAuth();
  const [f, setF] = useState({ ...EMPTY, ...start });
  const [errors, setErrors] = useState({});
  const [fail, setFail] = useState('');
  const [busy, setBusy] = useState(false);
  const bind = (name) => ({
    name, value: f[name], error: errors[name],
    onChange: (e) => { setF({ ...f, [name]: e.target.value }); if (errors[name]) setErrors({ ...errors, [name]: '' }); },
  });
  const submit = async (e) => {
    e.preventDefault();
    const found = check(f);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) return e.currentTarget.elements[first]?.focus();
    setBusy(true);
    setFail('');
    try {
      await saveExperience(f);
      notify('Thank you! Your experience goes live after a quick check.');
      onSaved();
    } catch (err) { setFail(err.message); setBusy(false); }
  };
  return (
    <Dialog title="Share your interview experience" onClose={onClose}>
      <form className="ex-form" onSubmit={submit} noValidate>
        <div className="pj-row">
          <Input label="Company" maxLength={80} placeholder="For example: TCS" {...bind('company')} />
          <Input label="Job role" maxLength={100} placeholder="For example: Customer Support" {...bind('role')} />
        </div>
        <div className="pj-row">
          <Input label="City (optional)" maxLength={60} {...bind('city')} />
          <Input label="Month of interview (optional)" type="month" max={thisMonth()} {...bind('month')} />
        </div>
        <div className="pj-row">
          <div className="field"><label htmlFor="ex-rounds">Rounds</label>
            <select id="ex-rounds" {...bind('rounds')}>{Array.from({ length: 10 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select></div>
          <div className="field"><label htmlFor="ex-level">How hard was it?</label>
            <select id="ex-level" {...bind('difficulty')}>{Object.entries(LEVELS).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></div>
        </div>
        <div className="field"><label htmlFor="ex-result">Result</label>
          <select id="ex-result" {...bind('result')}>{Object.entries(RESULTS).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></div>
        <div className="field">
          <label htmlFor="ex-q">Rounds and questions</label>
          <textarea id="ex-q" name="questions" rows={7} maxLength={3000} aria-invalid={Boolean(errors.questions)} value={f.questions}
            onChange={bind('questions').onChange}
            placeholder={'Round 1: Aptitude test, 30 questions in 30 minutes.\nRound 2: HR. Tell me about yourself. Why this company? Are you ready for night shifts?'} />
          <small className={errors.questions ? 'error' : 'hint'}>{errors.questions || `${f.questions.length} / 3000`}</small>
        </div>
        <div className="field">
          <label htmlFor="ex-tips">Tips for other students (optional)</label>
          <textarea id="ex-tips" name="tips" rows={3} maxLength={1000} value={f.tips} onChange={bind('tips').onChange}
            placeholder="For example: Carry 2 copies of your resume. They checked basic Excel." />
        </div>
        <label className="msg-check">
          <input type="checkbox" checked={f.showName} onChange={(e) => setF({ ...f, showName: e.target.checked })} />
          <span>Show my first name (for example "Ravi P."). Otherwise it says "A JobNexa24 student".</span>
        </label>
        <p className="hint">Do not write phone numbers, salaries of other people or anything the company asked you to keep secret. Our team checks every experience before it goes live.</p>
        {fail && <p className="error" role="alert">{fail}</p>}
        <button className="btn block" disabled={busy}>{busy ? 'Sending…' : 'Send for review'}</button>
      </form>
    </Dialog>
  );
}

export function ExperienceCard({ x }) {
  const [open, setOpen] = useState(false);
  const long = x.questions.length > 420 || x.questions.split('\n').length > 7;
  return (
    <article className="card ex-card">
      <div className="ex-top">
        <div>
          <h3>{x.company}</h3>
          <p className="muted-dark">{x.role}</p>
        </div>
        <span className={`ex-result ${x.result}`}>{RESULTS[x.result]}</span>
      </div>
      <p className="ex-facts">
        <span><Layers size={15} />{x.rounds} {x.rounds === 1 ? 'round' : 'rounds'}</span>
        <span className={`ex-level l${x.difficulty}`}>{LEVELS[x.difficulty]}</span>
        {x.city && <span><MapPin size={15} />{x.city}</span>}
        {x.interview_month && <span><CalendarDays size={15} />{month(x.interview_month)}</span>}
      </p>
      <div className={`ex-text${long && !open ? ' clipped' : ''}`}>
        <p>{x.questions}</p>
        {x.tips && <p className="ex-tips"><b>Tips: </b>{x.tips}</p>}
      </div>
      {long && <button type="button" className="link-btn" onClick={() => setOpen(!open)}>{open ? 'Show less' : 'Read all'}</button>}
      <small className="muted">{x.author} · shared {new Date(x.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</small>
    </article>
  );
}

// /experiences — what students were asked in interviews, company by company.
export default function Experiences() {
  const { user, loading } = useAuth();
  const loc = useLocation();
  const [params, setParams] = useSearchParams();
  const company = params.get('company') || '';
  const [q, setQ] = useState(company);
  const [list, setList] = useState(null);
  const [more, setMore] = useState(false);
  const [mine, setMine] = useState([]);
  const [writing, setWriting] = useState(false);
  const student = user?.role === 'student';

  const load = useCallback(async (offset = 0) => {
    const rows = await publicExperiences({ q: company, limit: PAGE, offset });
    if (rows === null) { setList([]); return; }
    setList((now) => (offset ? [...(now || []), ...rows] : rows));
    setMore(rows.length === PAGE);
  }, [company]);
  useEffect(() => { setList(null); load(0); setQ(company); }, [load, company]);
  const loadMine = useCallback(() => { if (student) myExperiences(user.id).then(setMine); }, [student, user?.id]);
  useEffect(loadMine, [loadMine]);

  const search = (e) => {
    e.preventDefault();
    const next = new URLSearchParams(params);
    if (q.trim()) next.set('company', q.trim()); else next.delete('company');
    setParams(next, { replace: true });
  };
  const remove = async (id) => {
    if (!window.confirm('Delete this experience?')) return;
    await deleteMyExperience(id);
    loadMine();
    load(0);
  };

  let share = null;
  if (!loading && !user) share = <Link className="btn gold-btn" to="/login" state={{ from: loc.pathname + loc.search }}><LogIn size={18} />Log in to share</Link>;
  else if (student) share = <button type="button" className="btn gold-btn" onClick={() => setWriting(true)}><PenLine size={18} />Share your experience</button>;

  return (
    <>
      <div className="band">
        <div className="wrap band-in">
          <div><h1>Interview experiences</h1><p>Real rounds and questions, shared by students who gave the interview</p></div>
          {share}
        </div>
      </div>
      <div className="wrap lift">
        <form className="ex-search" role="search" onSubmit={search}>
          <Search size={18} aria-hidden="true" />
          <input aria-label="Search by company or topic" placeholder="Search a company, role or topic" value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="btn small">Search</button>
        </form>
        {company && <p className="muted">Showing results for "<b>{company}</b>". <Link to="/experiences">Show all</Link></p>}

        {mine.length > 0 && (
          <section className="card pad ex-mine">
            <h2>Your experiences</h2>
            <ul>
              {mine.map((m) => (
                <li key={m.id}>
                  <span><b>{m.company}</b> · {m.role}</span>
                  <span className={`st st-${m.status}`}>{STATUS[m.status]}</span>
                  {m.status === 'rejected' && m.reject_reason && <small className="muted">{m.reject_reason}</small>}
                  <button type="button" className="icon-btn" aria-label={`Delete ${m.company}`} onClick={() => remove(m.id)}><Trash2 size={17} /></button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {!list ? <Skeleton kind="card" label="Loading experiences…" />
          : list.length === 0 ? (
            <div className="empty">
              <MessagesSquare size={40} className="empty-ic" />
              <h2>{company ? `No experiences for "${company}" yet` : 'No experiences yet'}</h2>
              <p>Gave an interview recently? Share the rounds and questions. It helps the next student a lot.</p>
              {share}
            </div>
          ) : (
            <>
              <div className="ex-grid">{list.map((x) => <ExperienceCard key={x.id} x={x} />)}</div>
              {more && <button type="button" className="btn ghost block" onClick={() => load(list.length)}>Show more</button>}
            </>
          )}
        <Link to="/prepare" className="prep-strip"><Building2 size={22} /><span><b>Prepare for your next interview</b>Questions, quizzes and mock interviews</span></Link>
      </div>
      {writing && <ShareForm start={company ? { company } : {}} onClose={() => setWriting(false)} onSaved={() => { setWriting(false); loadMine(); }} />}
    </>
  );
}
