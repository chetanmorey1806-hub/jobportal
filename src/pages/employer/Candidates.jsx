import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, FileCheck2, GraduationCap, MapPin, Search, Send, UserRoundSearch } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { inviteCandidate, myPostedJobs, searchCandidates } from '../../lib/api';
import { PASSING_YEARS, passText } from '../../lib/validate';

const live = (j) => j.status === 'approved' && j.lastDate >= new Date().toLocaleDateString('en-CA');

// /employer/candidates — students who allow companies to find them. Invite them to one of your live jobs.
export default function Candidates() {
  const { user, notify } = useAuth();
  const [jobs, setJobs] = useState(null);
  const [job, setJob] = useState('');
  const [form, setForm] = useState({ q: '', city: '', year: '' });
  const [query, setQuery] = useState(form);
  const [list, setList] = useState(null);
  const [more, setMore] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');

  useEffect(() => {
    myPostedJobs(user.id).then((all) => { const open = all.filter(live); setJobs(open); if (open[0]) setJob(open[0].dbId); }).catch(() => setJobs([]));
  }, [user.id]);

  const load = useCallback(async (offset = 0) => {
    setError('');
    try {
      const rows = await searchCandidates({ ...query, job: job || null, offset });
      setList((now) => (offset ? [...(now || []), ...rows] : rows));
      setMore(rows.length === 20);
    } catch (e) { setError(e.message); setList([]); }
  }, [query, job]);
  useEffect(() => { setList(null); load(0); }, [load]);

  const invite = async (c) => {
    setBusy(c.id);
    try {
      await inviteCandidate(job, c.id);
      setList((now) => now.map((x) => (x.id === c.id ? { ...x, invited: true } : x)));
      notify(`${c.name} invited. They get a notification to apply.`);
    } catch (e) { notify(e.message); }
    setBusy('');
  };
  const field = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) });

  return (
    <>
      <div className="band">
        <div className="wrap band-in">
          <div>
            <Link className="band-back" to={user.isAdmin ? '/admin' : '/employer'}><ArrowLeft size={17} />Back</Link>
            <h1>Find students</h1>
            <p>Students who allow companies to find them. Invite them to apply to your job.</p>
          </div>
        </div>
      </div>
      <div className="wrap lift">
        <form className="card pad cd-filters" onSubmit={(e) => { e.preventDefault(); setQuery(form); }}>
          <label className="field cd-q">Skills or education<input placeholder="For example: Excel, Tally, B.Com" maxLength={80} {...field('q')} /></label>
          <label className="field">City<input placeholder="Any city" maxLength={60} {...field('city')} /></label>
          <label className="field">Passing year<select value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })}><option value="">Any</option>{PASSING_YEARS.map((y) => <option key={y}>{y}</option>)}</select></label>
          <button className="btn"><Search size={17} />Search</button>
        </form>

        {jobs && jobs.length === 0 && (
          <p className="card pad cd-note">You need a live job to invite students. <Link to="/employer/post">Post a job</Link>; once it is approved you can invite students here.</p>
        )}
        {jobs && jobs.length > 0 && (
          <label className="field cd-job">Invite to this job
            <select value={job} onChange={(e) => setJob(e.target.value)}>
              {jobs.map((j) => <option key={j.dbId} value={j.dbId}>{j.title} · {j.city}</option>)}
            </select>
          </label>
        )}
        {error && <p className="error" role="alert">{error}</p>}

        {!list ? <p className="empty" role="status">Searching…</p>
          : list.length === 0 ? (
            <div className="empty"><UserRoundSearch size={40} className="empty-ic" /><h2>No students found</h2><p>Try fewer words or another city.</p></div>
          ) : (
            <>
              <div className="cd-grid">
                {list.map((c) => (
                  <article className="card cd-card" key={c.id}>
                    <h3>{c.name}</h3>
                    <p className="muted-dark"><GraduationCap size={15} />{[c.qualification, c.college, passText(c.passout_year)].filter(Boolean).join(', ') || 'Education not added'}</p>
                    {c.city && <p className="muted-dark"><MapPin size={15} />{c.city}</p>}
                    {c.skills && <div className="chips">{c.skills.split(',').map((x) => x.trim()).filter(Boolean).slice(0, 8).map((x) => <span className="chip" key={x}>{x}</span>)}</div>}
                    {c.has_resume && <p className="cd-resume"><FileCheck2 size={15} />Resume ready</p>}
                    <div className="cd-act">
                      {c.applied ? <span className="st st-selected"><Check size={13} /> Applied</span>
                        : c.invited ? <span className="st st-shortlisted"><Check size={13} /> Invited</span>
                          : <button type="button" className="btn small" disabled={!job || busy === c.id} onClick={() => invite(c)}><Send size={15} />Invite to apply</button>}
                    </div>
                  </article>
                ))}
              </div>
              {more && <button type="button" className="btn ghost block" onClick={() => load(list.length)}>Show more</button>}
            </>
          )}
        <p className="muted cd-privacy">You see only students who chose to be found. Their phone, email and resume reach you when they apply. Up to 30 invites a day.</p>
      </div>
    </>
  );
}
