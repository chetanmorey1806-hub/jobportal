import { Link, useLocation } from 'react-router-dom';
import { BookOpen, CircleCheck, CirclePlus, ExternalLink, GraduationCap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { jobSkills, learnLink, skillGap } from '../lib/skills';

// "What should I learn for this job?" Skills the job asks for, marked as ones the student has or still needs,
// with a link to the matching Prepare topic (or a free video when we have no topic for it).
export default function SkillGap({ job, text = '' }) {
  const { user } = useAuth();
  const loc = useLocation();
  const all = jobSkills(job, text);
  if (!all.length) return null;
  const student = user && user.role !== 'employer';
  const gap = student ? skillGap(job, text, user) : null;

  if (!gap) {
    return (
      <div className="sg">
        <h3><GraduationCap size={19} />Skills for this job</h3>
        <div className="chips">{all.map((s) => <span className="chip" key={s.name}>{s.name}</span>)}</div>
        {user?.role !== 'employer' && (
          <p className="muted sg-hint">
            {student
              ? <><Link to="/profile">Add your skills to your profile</Link> to see which ones you still need to learn.</>
              : <><Link to="/login" state={{ from: loc.pathname + loc.search }}>Log in</Link> to see which of these skills you already have.</>}
          </p>
        )}
      </div>
    );
  }

  const { have, missing } = gap;
  return (
    <div className="sg">
      <h3><GraduationCap size={19} />What to learn for this job</h3>
      <p className="sg-sum">
        {missing.length
          ? <>You have <b>{have.length} of {all.length}</b> skills this job asks for.</>
          : <><b>You have every skill this job asks for.</b> Practise the interview questions and apply.</>}
      </p>
      <div className="chips">
        {have.map((s) => <span className="chip sg-have" key={s.name}><CircleCheck size={14} />{s.name}</span>)}
        {missing.map((s) => <span className="chip sg-miss" key={s.name}><CirclePlus size={14} />{s.name}</span>)}
      </div>
      {missing.length > 0 && (
        <ul className="sg-learn">
          {missing.slice(0, 5).map((s) => (
            <li key={s.name}>
              <span>Learn <b>{s.name}</b></span>
              {s.topic
                ? <Link className="text-link" to={`/prepare/${s.topic}`}><BookOpen size={15} />Practise on JobNexa24</Link>
                : <a className="text-link" href={learnLink(s.name)} target="_blank" rel="noopener noreferrer">Free videos<ExternalLink size={14} /></a>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
