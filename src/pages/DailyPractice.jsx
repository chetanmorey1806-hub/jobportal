import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CircleCheck, CircleX, Flame, Trophy } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { currentStreak, DAILY_COUNT, doneToday, lastWeek, todayKey, todaysQuestions } from '../lib/daily';
import { celebrate } from '../lib/celebrate';

export function WeekDots({ daily }) {
  return (
    <ol className="dp-week" aria-label="Last 7 days">
      {lastWeek(daily).map((d) => (
        <li key={d.key} className={d.done ? 'on' : ''} title={d.key}><span>{d.done ? <Flame size={14} /> : ''}</span>{d.label}</li>
      ))}
    </ol>
  );
}

// /practice: 5 mixed questions a day. Finishing them keeps the streak going.
export default function DailyPractice() {
  const { user, finishDaily, notify } = useAuth();
  const loc = useLocation();
  const daily = user?.prep?.daily;
  const [questions] = useState(() => todaysQuestions());
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [playing, setPlaying] = useState(() => !doneToday(daily));
  const streak = currentStreak(daily);

  const item = questions[i];
  const [q, options, right, why] = item.q;
  const choose = (k) => { if (picked === null) { setPicked(k); if (k === right) setScore((s) => s + 1); } };
  const next = () => {
    if (i + 1 < questions.length) { setI(i + 1); setPicked(null); return; }
    setPlaying(false);
    if (user?.role === 'student') {
      const first = !doneToday(daily);
      try { finishDaily(score); } catch (e) { notify(e.message); }
      if (first) celebrate('Streak +1');
    }
  };
  const again = () => { setI(0); setPicked(null); setScore(0); setPlaying(true); };

  const todayScore = daily?.scores?.[todayKey()];
  return (
    <>
      <div className="band">
        <div className="wrap band-in">
          <div>
            <h1>Daily practice</h1>
            <p>{DAILY_COUNT} new questions every day from aptitude, HR, coding and more. About 3 minutes.</p>
          </div>
          {user && (
            <div className="dp-stats">
              <span className="dp-flame"><Flame size={22} /><b>{streak}</b> day streak</span>
              <span><Trophy size={18} />Best {daily?.best || 0}</span>
            </div>
          )}
        </div>
      </div>
      <div className="wrap lift dp">
        {user ? <WeekDots daily={daily} /> : (
          <p className="note"><Link to="/login" state={{ from: loc.pathname }}>Log in</Link> to save your streak. You can still practise.</p>
        )}

        {playing ? (
          <div className="card pad quiz">
            <p className="muted">Question {i + 1} of {questions.length} · <Link to={`/prepare/${item.topic}`}>{item.topicName}</Link></p>
            <div className="ready"><span className="bar"><i style={{ width: `${((i + (picked === null ? 0 : 1)) / questions.length) * 100}%` }} /></span></div>
            <h2>{q}</h2>
            <div className="opts">
              {options.map((o, k) => {
                const state = picked === null ? '' : k === right ? 'right' : k === picked ? 'wrong' : 'dim';
                return (
                  <button type="button" key={o} className={state} disabled={picked !== null} onClick={() => choose(k)}>
                    <span>{o}</span>{state === 'right' && <CircleCheck size={20} aria-label="Right answer" />}{state === 'wrong' && <CircleX size={20} aria-label="Your answer, wrong" />}
                  </button>
                );
              })}
            </div>
            <div aria-live="polite">{picked !== null && <p className="why"><b>{picked === right ? 'Right.' : 'Not right.'}</b> {why}</p>}</div>
            {picked !== null && <button type="button" className="btn block" onClick={next}>{i + 1 < questions.length ? 'Next question' : 'See result'}</button>}
          </div>
        ) : (
          <div className="card pad result dp-done">
            <span className="dp-big"><Flame size={40} /></span>
            <p className="big-score">{i + 1 === questions.length && picked !== null ? score : todayScore ?? score}<small>/{questions.length}</small></p>
            <h2>{user ? `Done for today! ${currentStreak(user.prep?.daily)} day streak` : 'Well done!'}</h2>
            <p className="muted">New questions tomorrow. Come back to keep your streak going.</p>
            <div className="actions">
              <Link className="btn" to="/prepare">More practice topics</Link>
              <button type="button" className="btn ghost" onClick={again}>Try today’s set again</button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
