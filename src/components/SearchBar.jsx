import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Clock3, MapPin, Search, X } from 'lucide-react';
import { EXPERIENCE_OPTIONS } from '../lib/search';

const titles = ['Software Engineer', 'Data Analyst', 'Intern', 'Sales', 'Customer Support', 'Marketing', 'HR', 'Designer', 'Accounts', 'QA'];
const cities = ['Pune', 'Mumbai', 'Bengaluru', 'Hyderabad', 'Chennai', 'Gurugram', 'Noida', 'Delhi', 'Remote'];

function Field({ icon, label, value, onChange, placeholder, list, options }) {
  return (
    <div className="search-field">
      {icon}
      <input type="text" aria-label={label} value={value} placeholder={placeholder} list={list}
        onChange={(e) => onChange(e.target.value)} autoComplete="off" enterKeyHint="search" />
      {value && <button type="button" className="clear" aria-label={`Clear ${label}`} onClick={() => onChange('')}><X size={18} /></button>}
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

  const submit = (e) => {
    e.preventDefault();
    const next = new URLSearchParams(params); // keep active filters
    next.delete('job');
    for (const [k, v] of [['q', q.trim()], ['l', l.trim()], ['exp', exp]]) v ? next.set(k, v) : next.delete(k);
    navigate(`/jobs?${next}`);
  };

  return (
    <form className="search" role="search" onSubmit={submit}>
      <Field icon={<Search size={20} />} label="what" value={q} onChange={setQ} list="dl-titles" options={titles}
        placeholder="Job title, skill or company" />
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
