import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, ChevronDown } from 'lucide-react';
import Mock from '../components/Mock';
import Quiz from '../components/Quiz';
import { useAuth } from '../context/AuthContext';
import { topicById } from '../data/prep';

export default function PrepTopic() {
  const topic = topicById(useParams().topic);
  const { user, toggleDone, notify } = useAuth();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const loc = useLocation();
  if (!topic) return <div className="wrap empty"><h1>This topic was not found</h1><Link className="btn" to="/prepare">All topics</Link></div>;

  const tabs = [['questions', 'Questions'], ...(topic.quiz ? [['quiz', 'Quiz']] : []), ['mock', 'Mock interview']];
  const tab = tabs.some(([k]) => k === params.get('tab')) ? params.get('tab') : 'questions';
  const done = user?.prep?.done || [];
  const toggle = (key) => {
    if (!user) return navigate('/login', { state: { from: loc.pathname } });
    try { toggleDone(key); } catch (e) { notify(e.message); }
  };

  return (
    <>
      <div className="band">
        <div className="wrap narrow">
          <Link to="/prepare" className="band-back"><ArrowLeft size={18} />All topics</Link>
          <h1>{topic.name}</h1>
          <p>{topic.about}</p>
        </div>
      </div>
      <div className="wrap narrow lift">
        <div className="tabs" role="group" aria-label="Practice type">
          {tabs.map(([k, label]) => <button type="button" key={k} aria-pressed={tab === k} onClick={() => setParams(k === 'questions' ? {} : { tab: k }, { replace: true })}>{label}</button>)}
        </div>
        {tab === 'questions' && topic.q.map(([q, a], i) => {
          const key = `${topic.id}-${i}`;
          const on = done.includes(key);
          return (
            <details className="card qa" key={key}>
              <summary><span className={`num ${on ? 'on' : ''}`}>{on ? <Check size={16} aria-label="Practised" /> : i + 1}</span><span className="grow">{q}</span><ChevronDown size={20} className="chev" /></summary>
              <div className="qa-body">
                <p>{a}</p>
                <button type="button" className={`btn ${on ? 'done' : 'ghost'}`} aria-pressed={on} onClick={() => toggle(key)}><Check size={18} />{on ? 'Practised' : 'Mark as practised'}</button>
              </div>
            </details>
          );
        })}
        {tab === 'quiz' && <Quiz key={topic.id} topic={topic} />}
        {tab === 'mock' && <Mock key={topic.id} topic={topic} />}
      </div>
    </>
  );
}
