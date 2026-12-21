import { useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
  ArrowUpRight, BadgeCheck, Banknote, BellRing, Building2, GraduationCap, Info, Landmark, LayoutGrid, ListChecks,
  CalendarPlus, School, Search, ShieldCheck, TrainFront, UserRound, X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { EXAMS, GROUPS, LEVELS, NOTICE_SITES, eligible, levelFor } from '../data/govt';
import { useLang } from '../i18n';
import { ExamDatesDialog, MyExamDates } from '../components/ExamDates';

// Icon and colour for each type of government job.
const LOOK = {
  maharashtra: [Landmark, 'orange'],
  central: [Building2, 'blue'],
  bank: [Banknote, 'green'],
  railway: [TrainFront, 'red'],
  defence: [ShieldCheck, 'olive'],
  teaching: [School, 'violet'],
};

export default function GovtJobs() {
  const { user } = useAuth();
  const { t, pick } = useLang();
  const [params, setParams] = useSearchParams();
  const group = GROUPS.includes(params.get('g')) ? params.get('g') : '';
  // Start from the student's own education when we know it.
  const [level, setLevel] = useState(() => levelFor(user?.qualification));
  const [q, setQ] = useState('');
  const [datesFor, setDatesFor] = useState(null);
  const loc = useLocation();
  const savedFor = (id) => (user?.prep?.exams || []).some((x) => x.exam === id && x.date >= new Date().toLocaleDateString('en-CA'));

  const setGroup = (g) => setParams(g ? { g } : {}, { replace: true });
  const words = q.trim().toLowerCase();
  const matches = (e) => !words || [e.name, e.body, e.posts.en, e.posts.mr].join(' ').toLowerCase().includes(words);
  const forLevel = EXAMS.filter((e) => eligible(e, level) && matches(e));
  const list = forLevel.filter((e) => !group || e.group === group);
  const countIn = (g) => forLevel.filter((e) => e.group === g).length;

  return (
    <>
      <div className="band gv-band">
        <div className="wrap gv-hero">
          <p className="gv-badge"><BadgeCheck size={15} />Official links only</p>
          <h1>{t('govt.title')}</h1>
          <p className="gv-sub">{t('govt.sub')}</p>
          <label className="gv-search">
            <Search size={19} aria-hidden="true" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search exam or post: MPSC, Police, SSC, Bank…" aria-label="Search exams" />
            {q && <button type="button" aria-label="Clear search" onClick={() => setQ('')}><X size={17} /></button>}
          </label>
          <ul className="gv-stats">
            <li><b>{EXAMS.length}</b><span>Exams</span></li>
            <li><b>{GROUPS.length}</b><span>Categories</span></li>
            <li><b>{new Set([...EXAMS, ...NOTICE_SITES].map((x) => x.site)).size}</b><span>Official sites</span></li>
          </ul>
        </div>
      </div>

      <div className="wrap lift gv-body">
        <div className="card gv-bar">
          <div className="gv-chips" role="group" aria-label={t('govt.type')}>
            <button type="button" className="gv-chip" aria-pressed={!group} onClick={() => setGroup('')}>
              <LayoutGrid size={16} />{t('govt.all')}<span>{forLevel.length}</span>
            </button>
            {GROUPS.map((g) => {
              const [Icon, tone] = LOOK[g];
              return (
                <button type="button" key={g} className={`gv-chip tone-${tone}`} aria-pressed={group === g} onClick={() => setGroup(g)}>
                  <Icon size={16} />{t(`govt.g.${g}`)}<span>{countIn(g)}</span>
                </button>
              );
            })}
          </div>
          <div className="gv-filter">
            <label htmlFor="govt-level"><GraduationCap size={17} />{t('govt.myEdu')}</label>
            <select id="govt-level" value={level} onChange={(e) => setLevel(e.target.value)}>
              <option value="">{t('govt.anyEdu')}</option>
              {LEVELS.map((l) => <option key={l} value={l}>{t(`edu.${l}`)}</option>)}
            </select>
            <span className="gv-count" role="status">{t('govt.count', { n: list.length })}</span>
          </div>
        </div>

        <p className="gv-note"><Info size={18} />{t('govt.disclaimer')}</p>
        <MyExamDates />

        <div className="gv-grid">
          {list.map((e) => {
            const [Icon, tone] = LOOK[e.group];
            return (
              <article key={e.id} className={`card gv-card tone-${tone}`}>
                <div className="gv-head">
                  <span className="gv-ic"><Icon size={22} /></span>
                  <div>
                    <span className="gv-tag">{t(`govt.g.${e.group}`)}</span>
                    <h2>{e.name}</h2>
                    <p className="gv-org">{e.body}</p>
                  </div>
                </div>
                <p className="gv-posts">{pick(e.posts)}</p>
                <dl className="gv-facts">
                  <div><dt><GraduationCap size={15} />{t('govt.edu')}</dt><dd>{t(`edu.${e.need}`)}</dd></div>
                  <div><dt><UserRound size={15} />{t('govt.age')}</dt><dd>{e.age ? t('govt.years', { n: e.age }) : t('govt.noAge')}</dd></div>
                </dl>
                <div className="gv-steps">
                  <p><ListChecks size={15} />{t('govt.stages')}</p>
                  <ol>{e.stages.map((s) => <li key={s}><span>{t(`stage.${s}`)}</span></li>)}</ol>
                </div>
                <a className="btn gv-go" href={e.site} target="_blank" rel="noopener noreferrer">
                  {t('govt.official')}<ArrowUpRight size={17} />
                </a>
                {user?.role === 'employer' ? null : user
                  ? <button type="button" className="text-link gv-dates" onClick={() => setDatesFor(e)}><CalendarPlus size={16} />{savedFor(e.id) ? 'Edit my dates' : 'Add my dates & get reminders'}</button>
                  : <Link className="text-link gv-dates" to="/login" state={{ from: loc.pathname + loc.search }}><CalendarPlus size={16} />Log in to get date reminders</Link>}
              </article>
            );
          })}
        </div>
        {!list.length && (
          <div className="card gv-empty">
            <Search size={28} />
            <p>{t('govt.none')}</p>
            {(q || group || level) && <button type="button" className="btn ghost" onClick={() => { setQ(''); setGroup(''); setLevel(''); }}>Show all exams</button>}
          </div>
        )}

        {datesFor && <ExamDatesDialog exam={datesFor} onClose={() => setDatesFor(null)} />}

        <section className="gv-notices">
          <div className="sec-head"><h2>{t('govt.notices')}</h2></div>
          <div className="gv-nlist">
            {NOTICE_SITES.map((n) => (
              <a key={n.site} className="card gv-nlink" href={n.site} target="_blank" rel="noopener noreferrer">
                <span className="gv-nic"><BellRing size={20} /></span>
                <span className="gv-ntext"><b>{n.name}</b><small>{pick(n.about)}</small></span>
                <ArrowUpRight size={19} />
              </a>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
