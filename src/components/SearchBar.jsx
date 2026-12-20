import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Clock3, MapPin, Mic, Search, X } from 'lucide-react';
import { buzz } from '../lib/haptic';
import { EXPERIENCE_OPTIONS } from '../lib/search';

const titles = ['Software Engineer', 'Data Analyst', 'Intern', 'Sales', 'Customer Support', 'Marketing', 'HR', 'Designer', 'Accounts', 'QA'];
const cities = ['Pune', 'Mumbai', 'Bengaluru', 'Hyderabad', 'Chennai', 'Gurugram', 'Noida', 'Delhi', 'Remote'];

// The empty "what" box types job ideas one letter at a time, then the next one.
// Stops while the box is in use, and for people who ask for less motion.
const HINTS = ['Software Engineer', 'Data Entry', 'Accountant', 'Customer Support', 'Driver', 'Sales Executive', 'Teacher', 'Nurse'];
function useTypingHint(still, fallback) {
  const [text, setText] = useState(fallback);
  useEffect(() => {
    if (still || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setText(fallback); return undefined; }
    let word = 0;
    let len = 0;
    let back = false;
    let timer;
    const step = () => {
      const w = HINTS[word];
      len += back ? -1 : 1;
      setText(`Try “${w.slice(0, len)}”${len < w.length && !back ? '|' : ''}`);
      let wait = back ? 35 : 85;
      if (!back && len === w.length) { back = true; wait = 1600; }
      else if (back && len === 0) { back = false; word = (word + 1) % HINTS.length; wait = 350; }
      timer = setTimeout(step, wait);
    };
    timer = setTimeout(step, 600);
    return () => clearTimeout(timer);
  }, [still, fallback]);
  return text;
}

// Speak instead of typing (Chrome, Edge, Android). The mic only shows where the browser supports it.
const Speech = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
function VoiceButton({ onText }) {
  const [on, setOn] = useState(false);
  const [rec, setRec] = useState(null);
  useEffect(() => () => rec?.abort(), [rec]);
  if (!Speech) return null;
  const start = () => {
    if (on) { rec?.stop(); return; }
    const r = new Speech();
    r.lang = 'en-IN';
    r.interimResults = false;
    r.maxAlternatives = 1;
    r.onresult = (e) => { const text = e.results[0]?.[0]?.transcript?.trim().replace(/[.?!]$/, ''); if (text) onText(text); };
    r.onend = () => setOn(false);
    r.onerror = () => { setOn(false); buzz('error'); };
    setRec(r);
    setOn(true);
    buzz('tap');
    try { r.start(); } catch { setOn(false); }
  };
  return (
    <button type="button" className={`mic ${on ? 'on' : ''}`} onClick={start} aria-pressed={on}
      aria-label={on ? 'Listening… tap to stop' : 'Search by voice'} title={on ? 'Listening…' : 'Search by voice'}>
      <Mic size={18} />
    </button>
  );
}

function Field({ icon, label, value, onChange, placeholder, list, options, typing, voice }) {
  const [focus, setFocus] = useState(false);
  const hint = useTypingHint(!typing || focus || Boolean(value), placeholder);
  return (
    <div className="search-field">
      {icon}
      <input type="text" aria-label={label} value={value} placeholder={hint} list={list}
        onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
        onChange={(e) => onChange(e.target.value)} autoComplete="off" enterKeyHint="search" />
      {value && <button type="button" className="clear" aria-label={`Clear ${label}`} onClick={() => onChange('')}><X size={18} /></button>}
      {voice && !value && <VoiceButton onText={voice} />}
      <datalist id={list}>{options.map((o) => <option key={o} value={o} />)}</datalist>
    </div>
  );
}

export default function SearchBar() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const urlQ = params.get('q') || '';
  const urlL = params.get('l') || '';
  const urlExp = params.get('exp') || '';
  const [q, setQ] = useState(urlQ);
  const [l, setL] = useState(urlL);
  const [exp, setExp] = useState(urlExp);
  useEffect(() => { setQ(urlQ); setL(urlL); setExp(urlExp); }, [urlQ, urlL, urlExp]);

  const submit = (e, spoken) => {
    e?.preventDefault();
    const next = new URLSearchParams(params); // keep active filters
    next.delete('job');
    for (const [k, v] of [['q', (spoken ?? q).trim()], ['l', l.trim()], ['exp', exp]]) v ? next.set(k, v) : next.delete(k);
    navigate(`/jobs?${next}`);
  };

  return (
    <form className="search" role="search" onSubmit={submit}>
      <Field icon={<Search size={20} />} label="what" value={q} onChange={setQ} list="dl-titles" options={titles}
        placeholder="Job title, skill or company" typing
        voice={(text) => { setQ(text); submit(null, text); }} />
      <Field icon={<MapPin size={20} />} label="where" value={l} onChange={setL} list="dl-cities" options={cities}
        placeholder="City or “remote”" />
      <label className="search-field experience-field">
        <Clock3 size={20} aria-hidden="true" />
        <select className="search-select" aria-label="Experience" value={exp} onChange={(e) => setExp(e.target.value)}>
          <option value="">Experience</option>
          {EXPERIENCE_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <button className="btn"><Search size={20} className="go-icon" aria-hidden="true" /><span className="go-text">Find jobs</span></button>
    </form>
  );
}
