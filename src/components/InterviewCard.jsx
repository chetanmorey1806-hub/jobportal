import { Link } from 'react-router-dom';
import { CircleCheck, Clock, MapPin, Video } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatTime, friendlyDate, fromKey, isPast, toKey } from '../lib/dates';

export default function InterviewCard({ job }) {
  const { user } = useAuth();
  const { date, time, mode, venue } = job.interview;
  const d = fromKey(date);
  const over = isPast(date, time);
  const mine = user?.applications.some((a) => a.jobId === job.id && a.interviewDate === date);
  return (
    <article className={`card int-card ${date === toKey(new Date()) ? 'today' : ''}`}>
      <div className="datebox" aria-hidden="true">
        <span>{d.toLocaleDateString('en-IN', { month: 'short' })}</span>
        <b>{d.getDate()}</b>
        <span>{d.toLocaleDateString('en-IN', { weekday: 'short' })}</span>
      </div>
      <div className="int-main">
        <span className="chip sample">Sample</span>
        <h3><Link className="stretch" to={`/jobs/${job.id}`}>{job.title}</Link></h3>
        <p className="muted-dark">{job.company}, {job.openings} openings</p>
        <p className="job-line"><Clock size={16} />{friendlyDate(date)}, {formatTime(time)}{over && <span className="chip">Started</span>}</p>
        <p className="job-line">{mode === 'Walk-in' ? <MapPin size={16} /> : <Video size={16} />}{mode === 'Walk-in' ? venue : mode}</p>
        {mine
          ? <p className="job-line green"><CircleCheck size={16} />You have applied</p>
          : <p className="job-line blue">View and apply</p>}
      </div>
    </article>
  );
}
