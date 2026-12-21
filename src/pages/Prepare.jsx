import { Link } from 'react-router-dom';
import { ArrowRight, CalendarClock, Mic } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { TOPICS } from '../data/prep';
import { friendlyDate, formatTime } from '../lib/dates';
import { countdown, myInterviews, startsAt } from '../lib/interviews';
import { TOPIC_ICONS } from '../lib/topicIcons';
import StreakCard from '../components/StreakCard';

export default function Prepare() {
  const { user } = useAuth();
  const done = user?.prep?.done || [];
  const total = TOPICS.reduce((n, t) => n + t.q.length, 0);
  const next = myInterviews(user).find((i) => startsAt(i) > new Date());
  return (
    <>
      <div className="band">
        <div className="wrap">
          <h1>Interview preparation</h1>
          <p>{total} questions, quizzes and mock interviews for every student</p>
        </div>
      </div>
      <div className="wrap lift">
        <StreakCard />
        {next ? (
          <Link to={`/interviews/${encodeURIComponent(next.id)}`} className="card next-int">
            <span className="ic"><CalendarClock size={24} /></span>
            <span className="grow"><b>{countdown(next)}: {next.title}</b>{next.company}. {friendlyDate(next.date)}, {formatTime(next.time)}</span>
            <ArrowRight size={20} />
          </Link>
        ) : (
          <Link to="/prepare/hr?tab=mock" className="card next-int">
            <span className="ic"><Mic size={24} /></span>
            <span className="grow"><b>Try a 5-question mock interview</b>Answer aloud with a two-minute timer</span>
            <ArrowRight size={20} />
          </Link>
        )}
        {user && <div className="ready big my-progress"><span className="bar"><i style={{ width: `${(done.length / total) * 100}%` }} /></span>{done.length}/{total} practised</div>}
        <div className="topics">
          {TOPICS.map((t) => {
            const Icon = TOPIC_ICONS[t.id];
            const n = t.q.filter((_, i) => done.includes(`${t.id}-${i}`)).length;
            const best = user?.prep?.scores?.[t.id];
            return (
              <Link key={t.id} to={`/prepare/${t.id}`} className="card topic">
                <span className={`topic-ic t-${t.id}`}><Icon size={24} strokeWidth={1.9} /></span>
                <b>{t.name}</b>
                <span className="muted">{t.about}</span>
                <span className="topic-meta">
                  <span>{n ? `${n}/${t.q.length} practised` : `${t.q.length} questions`}</span>
                  {t.quiz && <span>{best != null ? `Best quiz ${best}/${t.quiz.length}` : 'Quiz'}</span>}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
}
