import { Link } from 'react-router-dom';
import { Clock, MapPin, Video } from 'lucide-react';
import { formatTime, friendlyDate, fromKey } from '../lib/dates';
import { isToday } from '../lib/interviews';
import { interviewName, isOnline, walkinTime } from './PostedJobDetail';

// A company's walk-in or online interview date on a job posted on JobNexa24.
// Any student can attend or apply, so these show on Home for everyone.
export function interviewDrives(posted) {
  return posted
    .filter((j) => j.walkinDate)
    .map((j) => ({ job: j, date: j.walkinDate, time: j.walkinFrom || '' }))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
}

export default function DriveCard({ drive }) {
  const { job } = drive;
  const d = fromKey(drive.date);
  const online = isOnline(job);
  const time = walkinTime(job);
  return (
    <article className={`card int-card drive-card${online ? ' online' : ''}${isToday(drive) ? ' today' : ''}`}>
      <div className="datebox" aria-hidden="true">
        <span>{d.toLocaleDateString('en-IN', { month: 'short' })}</span><b>{d.getDate()}</b><span>{d.toLocaleDateString('en-IN', { weekday: 'short' })}</span>
      </div>
      <div className="int-main">
        <span className={`walkin-chip${online ? ' online' : ''}`}>{online ? <Video size={13} /> : <MapPin size={13} />}{interviewName(job)}</span>
        <h3><Link className="stretch" to={`/jobs/${job.id}`}>{job.title}</Link></h3>
        <p className="muted-dark">{job.company}</p>
        <p className="job-line"><Clock size={16} />{friendlyDate(drive.date)}{time ? `, ${time}` : drive.time ? `, ${formatTime(drive.time)}` : ''}</p>
        <p className="job-line">{online ? <Video size={16} /> : <MapPin size={16} />}{online ? 'Online' : job.walkinVenue || job.city}</p>
      </div>
    </article>
  );
}
