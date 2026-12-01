import { useEffect, useState } from 'react';
import { Mic, Volume2 } from 'lucide-react';
import { topicById } from '../data/prep';
import { useAuth } from '../context/AuthContext';

const LIMIT = 120;
const shuffle = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

// Two common questions first, then three from the chosen topic.
function build(topic) {
  if (topic.id === 'hr') return [topic.q[0], ...shuffle(topic.q.slice(1)).slice(0, 4)];
  const hr = topicById('hr').q;
  return [hr[0], ...shuffle(topic.q).slice(0, 3), shuffle(hr.slice(1))[0]].slice(0, 5);
}

export default function Mock({ topic }) {
  const { user, saveMock, notify } = useAuth();
  const [qs, setQs] = useState(null);
  const [i, setI] = useState(0);
  const [endsAt, setEndsAt] = useState(0);
  const [left, setLeft] = useState(LIMIT);
  const [shown, setShown] = useState(false);
  const [marks, setMarks] = useState([]);
  const running = qs && i < qs.length && !shown;

  useEffect(() => {
    if (!running) return undefined;
    const tick = () => {
      const s = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) setShown(true);
    };
    tick();
    const t = setInterval(tick, 250);
    return () => clearInterval(t);
  }, [running, endsAt]);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  const ask = () => { setEndsAt(Date.now() + LIMIT * 1000); setLeft(LIMIT); setShown(false); };
  const start = () => { setQs(build(topic)); setI(0); setMarks([]); ask(); };
  const speak = () => {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(qs[i][0]);
    u.lang = 'en-IN';
    window.speechSynthesis.speak(u);
  };
  const mark = (good) => {
    window.speechSynthesis?.cancel();
    const all = [...marks, good];
    setMarks(all);
    setI(i + 1);
    if (i + 1 < qs.length) ask();
    else if (user) { try { saveMock(topic.id, all.filter(Boolean).length, all.length); } catch (e) { notify(e.message); } }
  };

  if (!qs) {
    return (
      <div className="card pad result">
        <span className="mic"><Mic size={30} /></span>
        <h2>Mock interview: {topic.name}</h2>
        <p>5 questions, 2 minutes each. Answer aloud as in a real interview, then compare with the guide and rate yourself.</p>
        <p className="muted">Nothing is recorded.</p>
        <button type="button" className="btn" onClick={start}>Start</button>
      </div>
    );
  }
  if (i >= qs.length) {
    const good = marks.filter(Boolean).length;
    const weak = qs.filter((_, k) => !marks[k]);
    return (
      <div className="card pad result">
        <p className="big-score">{good}<small>/{qs.length}</small></p>
        <h2>{weak.length ? 'Practise these again' : 'You were confident in every answer'}</h2>
        {weak.length > 0 && <ul className="weak">{weak.map(([q]) => <li key={q}>{q}</li>)}</ul>}
        <button type="button" className="btn" onClick={start}>Start again</button>
      </div>
    );
  }
  const [q, guide] = qs[i];
  return (
    <div className="card pad quiz">
      <div className="mock-top">
        <p className="muted">Question {i + 1} of {qs.length}</p>
        <span className={`timer ${left <= 20 ? 'low' : ''}`} role="timer">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>
      </div>
      <h2>{q}</h2>
      {'speechSynthesis' in window && <button type="button" className="text-link" onClick={speak}><Volume2 size={18} />Read aloud</button>}
      {shown ? (
        <>
          <p className="why"><b>How to answer.</b> {guide}</p>
          <p className="rate">How was your answer?</p>
          <div className="actions two">
            <button type="button" className="btn ghost" onClick={() => mark(false)}>Need practice</button>
            <button type="button" className="btn" onClick={() => mark(true)}>Confident</button>
          </div>
        </>
      ) : <button type="button" className="btn block" onClick={() => setShown(true)}>I have answered</button>}
    </div>
  );
}
