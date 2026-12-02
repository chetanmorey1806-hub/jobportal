import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CalendarPlus, ChevronDown, Sparkles } from 'lucide-react';
import InterviewCard from '../components/InterviewCard';
import InterviewForm from '../components/InterviewForm';
import MyInterviewCard from '../components/MyInterviewCard';
import { UPCOMING_DAYS } from '../config';
import { useAuth } from '../context/AuthContext';
import { jobs } from '../data/jobs';
import { addDays, friendlyDate, fromKey, startOfDay, toKey } from '../lib/dates';
import { isToday, isUpcoming, myInterviews } from '../lib/interviews';

const samples = jobs.map((job) => ({ job, date: job.interview.date, time: job.interview.time }))
  .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

export default function Interviews() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [adding, setAdding] = useState(false);
  const upcomingTab = params.get('tab') === 'upcoming';
  const day = params.get('day');

  const set = (changes) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) v ? next.set(k, v) : next.delete(k);
    setParams(next, { replace: true });
  };

  const mine = myInterviews(user);
  const pick = (list) => (upcomingTab ? list.filter((i) => isUpcoming(i) && (!day || i.date === day)) : list.filter(isToday));
  const count = (test) => mine.filter(test).length + samples.filter(test).length;
  const shown = pick(mine);
  const shownSamples = pick(samples);
  const later = mine.filter((i) => !isToday(i) && !isUpcoming(i) && i.date > toKey(new Date()));
  const week = Array.from({ length: UPCOMING_DAYS }, (_, i) => toKey(addDays(startOfDay(), i + 1)));
  const byDay = [...new Set(shown.map((i) => i.date))];
  const add = () => (user ? setAdding(true) : navigate('/login', { state: { from: '/interviews' } }));

  return (
    <>
      <div className="band">
        <div className="wrap band-in">
          <div><h1>Interviews</h1><p>Today and the next {UPCOMING_DAYS} days</p></div>
          <button type="button" className="btn gold-btn" onClick={add}><CalendarPlus size={18} />Add interview</button>
        </div>
      </div>
      <div className="wrap lift">
        <div className="tabs" role="group" aria-label="Interview period">
          <button type="button" aria-pressed={!upcomingTab} onClick={() => set({ tab: '', day: '' })}>Today <span className="count">{count(isToday)}</span></button>
          <button type="button" aria-pressed={upcomingTab} onClick={() => set({ tab: 'upcoming' })}>Upcoming {UPCOMING_DAYS} days <span className="count">{count(isUpcoming)}</span></button>
        </div>

        {upcomingTab && (
          <div className="week">
            {week.map((k) => {
              const d = fromKey(k);
              const n = count((i) => i.date === k);
              return (
                <button type="button" key={k} aria-pressed={day === k} className={mine.some((i) => i.date === k) ? 'has-mine' : ''} onClick={() => set({ day: day === k ? '' : k })}>
                  <span>{d.toLocaleDateString('en-IN', { weekday: 'short' })}</span><b>{d.getDate()}</b><small>{n} {n === 1 ? 'interview' : 'interviews'}</small>
                </button>
              );
            })}
          </div>
        )}

        <section>
          <div className="sec-head"><h2>My interviews</h2></div>
          {byDay.map((k) => (
            <div key={k}>
              {upcomingTab && <h3 className="day-head">{friendlyDate(k)}</h3>}
              <div className="grid">{shown.filter((i) => i.date === k).map((i) => <MyInterviewCard key={i.id} item={i} />)}</div>
            </div>
          ))}
          {!shown.length && (
            <div className="card nudge">
              <p><b>{upcomingTab ? 'None of your interviews in this period' : 'No interview of yours today'}</b>
                <span>Add an interview to get a countdown, checklist and practice questions.</span></p>
              <button type="button" className="btn" onClick={add}><CalendarPlus size={18} />Add interview</button>
            </div>
          )}
          {upcomingTab && !day && later.length > 0 && <><h3 className="day-head">Later</h3><div className="grid">{later.map((i) => <MyInterviewCard key={i.id} item={i} />)}</div></>}
        </section>

        <Link to="/prepare" className="prep-strip"><Sparkles size={22} /><span><b>Prepare for your interview</b>Questions, quizzes and mock interviews</span></Link>

        {shownSamples.length > 0 && (
          // Open when the student has none of their own in this period, so the counts above match what is listed.
          <details className="samples" key={`${upcomingTab}-${day}`} open={!shown.length}>
            <summary><span><b>Sample walk-ins ({shownSamples.length})</b>Examples to see how it works, not real</span><ChevronDown size={20} className="chev" /></summary>
            <div className="grid">{shownSamples.map(({ job }) => <InterviewCard key={job.id} job={job} />)}</div>
          </details>
        )}
      </div>
      {adding && <InterviewForm onClose={() => setAdding(false)} />}
    </>
  );
}
