import { Link } from 'react-router-dom';
import { Clock, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CHECKLIST } from '../data/prep';
import { formatTime, friendlyDate, fromKey } from '../lib/dates';
import { countdown, isToday } from '../lib/interviews';

export default function MyInterviewCard({ item }) {
  const { user } = useAuth();
  const d = fromKey(item.date);
  const done = (user.prep?.checks?.[item.id] || []).length;
  return (
    <article className={`card int-card ${isToday(item) ? 'today' : ''}`}>
      <div className="datebox" aria-hidden="true">
        <span>{d.toLocaleDateString('en-IN', { month: 'short' })}</span><b>{d.getDate()}</b><span>{d.toLocaleDateString('en-IN', { weekday: 'short' })}</span>
      </div>
      <div className="int-main">
        <span className="chip green-chip">{countdown(item)}</span>
        <h3><Link className="stretch" to={`/interviews/${encodeURIComponent(item.id)}`}>{item.title}</Link></h3>
        <p className="muted-dark">{item.company}</p>
        <p className="job-line"><Clock size={16} />{friendlyDate(item.date)}, {formatTime(item.time)}</p>
        {item.place && <p className="job-line"><MapPin size={16} />{item.place}</p>}
        <div className="ready"><span className="bar"><i style={{ width: `${(done / CHECKLIST.length) * 100}%` }} /></span>{done}/{CHECKLIST.length} ready</div>
      </div>
    </article>
  );
}
