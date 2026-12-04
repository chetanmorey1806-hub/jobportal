import { useEffect, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Eye, PenLine, Plus, RotateCcw, Trash2, WandSparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../i18n';

// The resume itself is always in English: that is what employers and ATS software expect.
// The draft stays in this browser (localStorage). "Download PDF" builds a real-text PDF (lib/resumePdf.js)

const ROWS = {
  education: ['degree', 'college', 'year', 'score'],
  projects: ['title', 'detail'],
  experience: ['role', 'company', 'period', 'detail'],
};
const blank = (kind) => Object.fromEntries(ROWS[kind].map((k) => [k, '']));

function fromProfile(u) {
  return {
    name: u?.name || '', email: u?.email || '', phone: u?.mobile || '', city: u?.city || '', headline: u?.qualification ? `${u.qualification} fresher` : '',
    links: '', objective: '',
    education: [{ ...blank('education'), degree: u?.qualification || '', college: u?.college || '', year: u?.passoutYear || '' }],
    skills: u?.skills || '', projects: [blank('projects')], experience: [], certifications: '', languages: 'English, Hindi, Marathi',
  };
}

const lines = (s) => s.split('\n').map((x) => x.trim()).filter(Boolean);
const list = (s) => s.split(',').map((x) => x.trim()).filter(Boolean);
const filled = (row) => Object.values(row).some((v) => v.trim());

function sampleObjective(cv) {
  const skills = list(cv.skills).slice(0, 3);
  const who = cv.headline.trim() || 'fresher';
  return `Motivated ${who} looking for an entry-level role where I can use my ${skills.length ? `skills in ${skills.join(', ')}` : 'skills'}, keep learning and grow with the company.`;
}

function Field({ label, multi, ...rest }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {multi ? <textarea id={id} rows={3} {...rest} /> : <input id={id} {...rest} />}
    </div>
  );
}

// Wait for the login check, then start fresh per account so one student never sees another's draft.
export default function ResumeBuilder() {
  const { user, loading } = useAuth();
  if (loading) return <p className="empty" role="status">Loading…</p>;
  return <Builder key={user?.id || 'guest'} user={user} />;
}

function Builder({ user }) {
  const { notify } = useAuth();
  const { t } = useLang();
  const key = `jk-resume-${user?.id || 'guest'}`;
  const [cv, setCv] = useState(() => {
    try { const saved = JSON.parse(localStorage.getItem(key)); if (saved?.education) return saved; } catch { /* bad JSON */ }
    return fromProfile(user);
  });
  const [view, setView] = useState('edit');

  useEffect(() => {
    const id = setTimeout(() => { try { localStorage.setItem(key, JSON.stringify(cv)); } catch { /* storage full */ } }, 400);
    return () => clearTimeout(id);
  }, [cv, key]);

  const set = (name) => ({ value: cv[name], onChange: (e) => setCv({ ...cv, [name]: e.target.value }) });
  const setRow = (kind, i, name, value) => setCv({ ...cv, [kind]: cv[kind].map((r, j) => (j === i ? { ...r, [name]: value } : r)) });
  const addRow = (kind) => setCv({ ...cv, [kind]: [...cv[kind], blank(kind)] });
  const dropRow = (kind, i) => setCv({ ...cv, [kind]: cv[kind].filter((_, j) => j !== i) });

  const reset = () => { if (window.confirm(t('rb.resetAsk'))) setCv(fromProfile(user)); };
  const [making, setMaking] = useState(false);
  // Builds the PDF in the browser and downloads it. The PDF code loads only on first use.
  const download = async () => {
    setMaking(true);
    try {
      const { resumePdf } = await import('../lib/resumePdf');
      const file = resumePdf(cv);
      notify(`Downloaded ${file}`);
    } catch {
      notify('Could not make the PDF. Check your internet and try again.');
    }
    setMaking(false);
  };

  const rows = (kind, title, labels) => (
    <fieldset className="card pad rb-set">
      <legend>{title}</legend>
      {cv[kind].map((row, i) => (
        <div className="rb-row" key={i}>
          <div className="form-grid">
            {ROWS[kind].map((f) => (
              <Field key={f} label={labels[f]} multi={f === 'detail'} placeholder={f === 'detail' ? t('rb.linesHint') : undefined}
                value={row[f]} onChange={(e) => setRow(kind, i, f, e.target.value)} />
            ))}
          </div>
          <button type="button" className="text-link rb-del" onClick={() => dropRow(kind, i)}><Trash2 size={16} />{t('rb.remove')}</button>
        </div>
      ))}
      <button type="button" className="btn ghost small" onClick={() => addRow(kind)}><Plus size={16} />{t('rb.add')}</button>
    </fieldset>
  );

  const contact = [cv.phone, cv.email, cv.city, ...list(cv.links)].filter((x) => x.trim());
  const education = cv.education.filter(filled);
  const projects = cv.projects.filter(filled);
  const experience = cv.experience.filter(filled);

  return (
    <>
      <div className="band no-print">
        <div className="wrap band-in">
          <div><h1>{t('rb.title')}</h1><p>{t('rb.sub')}</p></div>
          <button type="button" className="btn gold-btn" onClick={download} disabled={making}><Download size={18} />{making ? t('rb.making') : t('rb.download')}</button>
        </div>
      </div>

      <div className="wrap lift">
        <div className="tabs rb-switch no-print" role="group" aria-label={t('rb.title')}>
          <button type="button" aria-pressed={view === 'edit'} onClick={() => setView('edit')}><PenLine size={16} /> {t('rb.edit')}</button>
          <button type="button" aria-pressed={view === 'preview'} onClick={() => setView('preview')}><Eye size={16} /> {t('rb.preview')}</button>
        </div>

        <div className={`rb show-${view}`}>
          <form className="rb-form no-print" onSubmit={(e) => e.preventDefault()}>
            <fieldset className="card pad rb-set">
              <legend>{t('rb.personal')}</legend>
              <div className="form-grid">
                <Field label={t('rb.name')} autoComplete="name" {...set('name')} />
                <Field label={t('rb.headline')} placeholder="B.Com fresher" {...set('headline')} />
                <Field label={t('rb.phone')} inputMode="tel" autoComplete="tel" {...set('phone')} />
                <Field label={t('rb.email')} type="email" autoComplete="email" {...set('email')} />
                <Field label={t('rb.city')} {...set('city')} />
                <Field label={t('rb.links')} placeholder="linkedin.com/in/your-name" {...set('links')} />
              </div>
            </fieldset>

            <fieldset className="card pad rb-set">
              <legend>{t('rb.objective')}</legend>
              <Field label={t('rb.objectiveLabel')} multi {...set('objective')} />
              <button type="button" className="btn ghost small" onClick={() => setCv({ ...cv, objective: sampleObjective(cv) })}>
                <WandSparkles size={16} />{t('rb.sample')}
              </button>
            </fieldset>

            {rows('education', t('rb.education'), { degree: t('rb.degree'), college: t('rb.college'), year: t('rb.year'), score: t('rb.score') })}

            <fieldset className="card pad rb-set">
              <legend>{t('rb.skills')}</legend>
              <Field label={t('rb.skillsLabel')} placeholder="Tally, MS Excel, Communication" {...set('skills')} />
            </fieldset>

            {rows('projects', t('rb.projects'), { title: t('rb.projTitle'), detail: t('rb.detail') })}
            {rows('experience', t('rb.experience'), { role: t('rb.role'), company: t('rb.company'), period: t('rb.period'), detail: t('rb.detail') })}

            <fieldset className="card pad rb-set">
              <legend>{t('rb.more')}</legend>
              <Field label={t('rb.certs')} multi placeholder={t('rb.linesHint')} {...set('certifications')} />
              <Field label={t('rb.languages')} {...set('languages')} />
            </fieldset>

            <div className="actions">
              <button type="button" className="btn" onClick={download} disabled={making}><Download size={18} />{making ? t('rb.making') : t('rb.download')}</button>
              <button type="button" className="btn ghost" onClick={reset}><RotateCcw size={18} />{t('rb.reset')}</button>
            </div>
            <p className="hint rb-tip">{t('rb.tip')} {user && <Link to="/profile">{t('rb.upload')}</Link>}</p>
          </form>

          <div className="rb-preview">
            <article className="cv-paper" aria-label={t('rb.preview')}>
              <header>
                <h1>{cv.name || 'Your Name'}</h1>
                {cv.headline && <p className="cv-head">{cv.headline}</p>}
                {contact.length > 0 && <p className="cv-contact">{contact.join('  |  ')}</p>}
              </header>
              {cv.objective.trim() && <section><h2>Career Objective</h2><p>{cv.objective}</p></section>}
              {education.length > 0 && (
                <section><h2>Education</h2>
                  {education.map((r, i) => (
                    <div className="cv-item" key={i}>
                      <p className="cv-row"><b>{r.degree}</b><span>{r.year}</span></p>
                      <p>{[r.college, r.score].filter(Boolean).join(', ')}</p>
                    </div>
                  ))}
                </section>
              )}
              {list(cv.skills).length > 0 && <section><h2>Skills</h2><p>{list(cv.skills).join(', ')}</p></section>}
              {experience.length > 0 && (
                <section><h2>Experience and Internships</h2>
                  {experience.map((r, i) => (
                    <div className="cv-item" key={i}>
                      <p className="cv-row"><b>{[r.role, r.company].filter(Boolean).join(', ')}</b><span>{r.period}</span></p>
                      {lines(r.detail).length > 0 && <ul>{lines(r.detail).map((l) => <li key={l}>{l}</li>)}</ul>}
                    </div>
                  ))}
                </section>
              )}
              {projects.length > 0 && (
                <section><h2>Projects</h2>
                  {projects.map((r, i) => (
                    <div className="cv-item" key={i}>
                      <p><b>{r.title}</b></p>
                      {lines(r.detail).length > 0 && <ul>{lines(r.detail).map((l) => <li key={l}>{l}</li>)}</ul>}
                    </div>
                  ))}
                </section>
              )}
              {lines(cv.certifications).length > 0 && <section><h2>Certifications</h2><ul>{lines(cv.certifications).map((l) => <li key={l}>{l}</li>)}</ul></section>}
              {cv.languages.trim() && <section><h2>Languages</h2><p>{cv.languages}</p></section>}
            </article>
          </div>
        </div>
      </div>
    </>
  );
}
