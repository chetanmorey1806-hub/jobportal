import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { buzz } from '../lib/haptic';

export default function SaveButton({ job }) {
  const { user, loading, toggleSave, toggleSaveReal, notify } = useAuth();
  const navigate = useNavigate();
  const loc = useLocation();
  const live = job.real || job.posted; // live and company-posted jobs keep a small copy when saved
  const [pop, setPop] = useState(0);
  const saved = Boolean(live ? user?.savedReal?.some((x) => x.id === job.id) : user?.saved.includes(job.id));

  const click = () => {
    if (loading) return; // account still loading after a page refresh
    if (!user) return navigate('/login', { state: { from: loc.pathname + loc.search } });
    try {
      if (live) toggleSaveReal(job);
      else toggleSave(job.id);
      setPop(saved ? 0 : Date.now());
      buzz(saved ? 'tap' : 'save');
      notify(saved ? 'Removed from saved jobs' : 'Job saved');
    } catch (e) { notify(e.message); }
  };

  return (
    <button type="button" className={`icon-btn save-btn ${saved ? 'on' : ''} ${pop ? 'pop' : ''}`} onClick={click} aria-pressed={saved}
      aria-label={`${saved ? 'Remove saved job' : 'Save job'}: ${job.title}`}>
      <Bookmark key={pop} size={21} fill={saved ? 'currentColor' : 'none'} />
      {pop > 0 && <span className="save-burst" key={`b${pop}`} aria-hidden="true" />}
    </button>
  );
}
