import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CalendarCheck, Check, UsersRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { rsvpWalkin, walkinGoing } from '../lib/api';

// "I'm going" on an upcoming walk-in or online interview. The student gets a reminder
// the evening before and on the morning of the interview; the company sees only how many are coming.
export default function WalkinRsvp({ job }) {
  const { user, loading, notify } = useAuth();
  const loc = useLocation();
  const [state, setState] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    walkinGoing(job.dbId).then((s) => alive && setState(s)).catch(() => {});
    return () => { alive = false; };
  }, [job.dbId, user?.id]);

  if (!state || loading) return null; // not set up yet, or still loading
  const online = job.interviewMode === 'online';
  const others = state.count - (state.me ? 1 : 0);
  const countText = state.count
    ? `${state.count} ${state.count === 1 ? 'student is' : 'students are'} ${online ? 'joining' : 'coming'}`
    : `Be the first to say you are ${online ? 'joining' : 'coming'}`;

  const toggle = async () => {
    setBusy(true);
    try {
      const count = await rsvpWalkin(job.dbId, !state.me);
      setState({ count, me: !state.me });
      notify(state.me ? 'Removed. You will not get reminders for this interview.' : 'Done! We will remind you the evening before and on the morning of the interview.');
    } catch (e) { notify(e.message); }
    setBusy(false);
  };

  let action;
  if (!user) action = <Link className="btn" to="/login" state={{ from: loc.pathname }}><CalendarCheck size={17} />{online ? "I'll join" : "I'm going"}</Link>;
  else if (user.role !== 'student') action = null;
  else if (state.me) {
    action = (
      <>
        <span className="rsvp-on"><Check size={17} />You are {online ? 'joining' : 'going'}</span>
        <button type="button" className="btn ghost small" disabled={busy} onClick={toggle}>Not going</button>
      </>
    );
  } else action = <button type="button" className="btn" disabled={busy} onClick={toggle}><CalendarCheck size={17} />{online ? "I'll join" : "I'm going"}</button>;

  return (
    <div className="rsvp">
      <div className="rsvp-actions">{action}</div>
      <p className="rsvp-count"><UsersRound size={15} />{state.me && others > 0 ? `You and ${others} more ${others === 1 ? 'student' : 'students'}` : countText}</p>
      {user?.role === 'student' && !state.me && <small>Get a reminder the evening before and on the morning of the interview.</small>}
    </div>
  );
}
