import { useLocation, useNavigate } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function SaveButton({ job }) {
  const { user, toggleSave, notify } = useAuth();
  const navigate = useNavigate();
  const loc = useLocation();
  const saved = Boolean(user?.saved.includes(job.id));

  const click = () => {
    if (!user) return navigate('/login', { state: { from: loc.pathname + loc.search } });
    try {
      toggleSave(job.id);
      notify(saved ? 'Removed from saved jobs' : 'Job saved');
    } catch (e) { notify(e.message); }
  };

  return (
    <button type="button" className={`icon-btn ${saved ? 'on' : ''}`} onClick={click} aria-pressed={saved}
      aria-label={`${saved ? 'Remove saved job' : 'Save job'}: ${job.title}`}>
      <Bookmark size={21} fill={saved ? 'currentColor' : 'none'} />
    </button>
  );
}
