import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CalendarPlus, Clock, Download, MapPin, Pencil, Phone, Trash2, Users, Video } from 'lucide-react';
import InterviewForm from '../components/InterviewForm';
import { useAuth } from '../context/AuthContext';
import { CHECKLIST, topicById } from '../data/prep';
import { daysFromToday, formatTime, friendlyDate } from '../lib/dates';
import { countdown, downloadIcs, googleCalendarUrl, myInterviews } from '../lib/interviews';

export default function InterviewPage() {
  const { id } = useParams();
  const { user, toggleCheck, removeInterview, notify } = useAuth();
  const navigate = useNavigate();
  const [edit, setEdit] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const item = myInterviews(user).find((i) => i.id === id);
  if (!item) return <div className="wrap empty"><h1>This interview was not found</h1><Link className="btn" to="/interviews">See interviews</Link></div>;

  const checks = user.prep?.checks?.[id] || [];
  const left = daysFromToday(item.date);
  const ModeIcon = { 'Video call': Video, 'Phone call': Phone }[item.mode] || Users;
  const topic = topicById(item.topic);
  const link = /^https?:\/\/\S+$/i.test(item.place || '') ? item.place : null;
  const run = (fn) => { try { fn(); } catch (e) { notify(e.message); } };
  const due = (before) => (left < 0 ? '' : left > before ? `${left - before} ${left - before === 1 ? 'day' : 'days'} from now` : left === before ? 'Do today' : 'Do now');

  return (
    <>
      <div className="band">
        <div className="wrap narrow">
          <Link to="/interviews?tab=upcoming" className="band-back"><ArrowLeft size={18} />Interviews</Link>
          <p className="big-count">{countdown(item)}</p>
          <h1>{item.title}</h1>
          <p>{item.company}</p>
        </div>
      </div>
      <div className="wrap narrow lift">
        <div className="card pad int-facts">
          <p className="job-line"><Clock size={18} />{friendlyDate(item.date)}, {formatTime(item.time)}</p>
          {item.mode && <p className="job-line"><ModeIcon size={18} />{item.mode}</p>}
          {item.place && <p className="job-line"><MapPin size={18} />{link ? <a href={link} target="_blank" rel="noopener noreferrer">{link}</a> : item.place}</p>}
          <div className="actions">
            {left >= 0 && (
              <>
                <a className="btn" href={googleCalendarUrl(item)} target="_blank" rel="noopener noreferrer"><CalendarPlus size={18} />Add to Google Calendar</a>
                <button type="button" className="btn ghost" onClick={() => { downloadIcs(item); notify('Calendar file downloaded. Open it to add the interview.'); }}><Download size={18} />Phone / Outlook calendar</button>
              </>
            )}
            {item.jobId
              ? <Link className="btn ghost" to="/applied-jobs"><Pencil size={17} />Change in Applied jobs</Link>
              : <>
                <button type="button" className="btn ghost" onClick={() => setEdit(true)}><Pencil size={17} />Edit</button>
                {confirm
                  ? <button type="button" className="btn danger" onClick={() => run(() => { removeInterview(id); notify('Interview removed'); navigate('/interviews', { replace: true }); })}>Confirm remove</button>
                  : <button type="button" className="btn ghost red-text" onClick={() => setConfirm(true)}><Trash2 size={17} />Remove</button>}
              </>}
          </div>
        </div>

        <div className="card pad">
          <h2>Preparation plan</h2>
          <div className="ready big"><span className="bar"><i style={{ width: `${(checks.length / CHECKLIST.length) * 100}%` }} /></span>{checks.length}/{CHECKLIST.length} done</div>
          <ul className="plan-list">
            {CHECKLIST.map(([key, before, text]) => {
              const on = checks.includes(key);
              return (
                <li key={key}>
                  <label className={on ? 'on' : ''}>
                    <input type="checkbox" checked={on} onChange={() => run(() => toggleCheck(id, key))} />
                    <span>{text}</span>
                    {!on && <small className={left >= 0 && left <= before ? 'now' : ''}>{due(before)}</small>}
                  </label>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="prep-links">
          {[['Practise questions', topic, `/prepare/${topic.id}`], ['HR questions', topicById('hr'), '/prepare/hr'], ['Start mock interview', topic, `/prepare/${topic.id}?tab=mock`]]
            .filter(([t]) => t !== 'HR questions' || topic.id !== 'hr')
            .map(([label, t, to]) => <Link key={label} className="card prep-link" to={to}><span><b>{label}</b>{t.name}</span><ArrowRight size={20} /></Link>)}
        </div>
      </div>
      {edit && <InterviewForm item={item} onClose={() => setEdit(false)} />}
    </>
  );
}
