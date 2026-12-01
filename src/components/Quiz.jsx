import { useState } from 'react';
import { CircleCheck, CircleX } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Quiz({ topic }) {
  const { user, saveScore, notify } = useAuth();
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [over, setOver] = useState(false);
  const [q, options, right, why] = topic.quiz[i];

  const choose = (k) => { if (picked === null) { setPicked(k); if (k === right) setScore(score + 1); } };
  const next = () => {
    if (i + 1 < topic.quiz.length) { setI(i + 1); setPicked(null); return; }
    setOver(true);
    if (user) { try { saveScore(topic.id, score); } catch (e) { notify(e.message); } }
  };

  if (over) {
    const pct = score / topic.quiz.length;
    return (
      <div className="card pad result">
        <p className="big-score">{score}<small>/{topic.quiz.length}</small></p>
        <h2>{pct >= 0.8 ? 'Very good' : pct >= 0.5 ? 'Good start' : 'Keep practising'}</h2>
        <p className="muted">{user ? 'Your best score is saved.' : 'Log in to save your scores.'}</p>
        <button type="button" className="btn" onClick={() => { setI(0); setPicked(null); setScore(0); setOver(false); }}>Try again</button>
      </div>
    );
  }
  return (
    <div className="card pad quiz">
      <p className="muted">Question {i + 1} of {topic.quiz.length}</p>
      <div className="ready"><span className="bar"><i style={{ width: `${((i + (picked === null ? 0 : 1)) / topic.quiz.length) * 100}%` }} /></span></div>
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
      {picked !== null && <button type="button" className="btn block" onClick={next}>{i + 1 < topic.quiz.length ? 'Next question' : 'See result'}</button>}
    </div>
  );
}
