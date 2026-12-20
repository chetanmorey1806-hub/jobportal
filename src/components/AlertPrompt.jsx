import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BellRing } from 'lucide-react';
import { getPrefs } from '../lib/api';

// Home page card, shown only to students who have not set a job alert yet.
export default function AlertPrompt({ userId }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let alive = true;
    getPrefs(userId).then((p) => alive && setShow(p === null)).catch(() => {}); // tables not set up: show nothing
    return () => { alive = false; };
  }, [userId]);
  if (!show) return null;
  return (
    <Link to="/notifications" className="card next-int alert-prompt">
      <span className="ic"><BellRing size={24} /></span>
      <span className="grow"><b>Get job alerts</b>Choose your city and field. We will tell you when a new job comes.</span>
      <ArrowRight size={20} />
    </Link>
  );
}
