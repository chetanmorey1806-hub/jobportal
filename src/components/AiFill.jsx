import { useState } from 'react';
import { ImagePlus, Sparkles, TriangleAlert, X } from 'lucide-react';
import { aiFillJob } from '../lib/api';

// Photos are shrunk in the browser so the upload stays small (Vercel limit about 4.5 MB).
function shrink(file, max = 1600) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve({ type: 'image/jpeg', data: c.toDataURL('image/jpeg', 0.85).split(',')[1], preview: c.toDataURL('image/jpeg', 0.6) });
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('This photo could not be opened. Use a JPG or PNG.')); };
    img.src = url;
  });
}

const today = () => new Date().toLocaleDateString('en-CA');
const s = (v) => (v === null || v === undefined ? '' : String(v));

// AI fields (api/ai-fill.js) → job form fields. Empty AI values keep what the form already has.
export function applyAi(f, a) {
  const iv = a.interview || {};
  const walkin = iv.kind !== 'none' && Boolean(iv.date) && iv.date >= today();
  return {
    ...f,
    title: s(a.title) || f.title,
    company: s(a.company) || f.company,
    city: s(a.city) || f.city,
    officeAddress: s(a.office_address),
    mode: a.mode || f.mode,
    type: a.type || f.type,
    category: a.category || f.category,
    minExp: s(a.min_exp ?? 0),
    salaryMin: s(a.salary_min),
    salaryMax: s(a.salary_max),
    openings: a.openings > 0 ? String(a.openings) : f.openings,
    qualification: s(a.qualification),
    skills: s(a.skills),
    description: s(a.description) || f.description,
    lastDate: a.last_date && a.last_date >= today() ? a.last_date : walkin && iv.date > f.lastDate ? iv.date : f.lastDate,
    walkin,
    interviewMode: iv.kind === 'online' ? 'online' : 'walkin',
    walkinDate: walkin ? iv.date : '',
    walkinFrom: walkin ? s(iv.from) : '',
    walkinTo: walkin ? s(iv.to) : '',
    walkinVenue: walkin ? s(iv.venue) : '',
  };
}

// Admin → Post a job: paste an advertisement or add a poster photo, and the AI fills the form below.
export default function AiFill({ onFill }) {
  const [text, setText] = useState('');
  const [photo, setPhoto] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [warnings, setWarnings] = useState(null);

  const pick = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    try { setPhoto(await shrink(file)); } catch (err) { setError(err.message); }
  };
  const run = async () => {
    if (!text.trim() && !photo) return setError('Paste the advertisement or add a photo first.');
    setBusy(true);
    setError('');
    try {
      const fields = await aiFillJob({ text: text.trim(), ...(photo && { image: { type: photo.type, data: photo.data } }) });
      onFill(fields);
      setWarnings(fields.warnings || []);
    } catch (err) { setError(err.message); }
    setBusy(false);
  };

  return (
    <section className="ai-fill" aria-label="Fill with AI">
      <div className="ai-head">
        <span className="ai-ic"><Sparkles size={20} /></span>
        <div><b>Fill with AI</b><small>Paste a job or walk-in advertisement, or add a photo of a poster. The AI fills the form; you check it and post.</small></div>
      </div>
      <textarea rows={4} maxLength={8000} value={text} onChange={(e) => setText(e.target.value)} aria-label="Advertisement text"
        placeholder="Paste the advertisement here (from WhatsApp, LinkedIn, a company website or a newspaper)" />
      <div className="ai-row">
        {photo ? (
          <span className="ai-photo"><img src={photo.preview} alt="Advertisement photo" /><button type="button" className="icon-btn" aria-label="Remove photo" onClick={() => setPhoto(null)}><X size={16} /></button></span>
        ) : (
          <label className="btn ghost"><ImagePlus size={17} />Add photo<input type="file" accept="image/jpeg,image/png,image/webp" className="sr" onChange={pick} /></label>
        )}
        <button type="button" className="btn" disabled={busy} onClick={run}><Sparkles size={17} />{busy ? 'Reading…' : 'Fill the form'}</button>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {warnings && (
        <div className={`ai-done${warnings.length ? ' warn' : ''}`} role="status">
          <p><b>Form filled.</b> Check every field below against the advertisement before posting.</p>
          {warnings.length > 0 && <ul>{warnings.map((w) => <li key={w}><TriangleAlert size={15} />{w}</li>)}</ul>}
        </div>
      )}
    </section>
  );
}
