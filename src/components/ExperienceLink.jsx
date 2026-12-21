import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessagesSquare } from 'lucide-react';
import { experienceCount } from '../lib/api';

// "3 interview experiences at Acme" on a job page. Hidden when there are none.
export default function ExperienceLink({ company }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let alive = true;
    experienceCount(company).then((c) => alive && setN(c));
    return () => { alive = false; };
  }, [company]);
  if (!n) return null;
  return (
    <Link className="ex-link" to={`/experiences?company=${encodeURIComponent(company)}`}>
      <MessagesSquare size={18} />{n} interview {n === 1 ? 'experience' : 'experiences'} at {company}
    </Link>
  );
}
