import { Link } from 'react-router-dom';
import { ArrowRight, Flame } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { currentStreak, DAILY_COUNT, doneToday } from '../lib/daily';

// "🔥 7 day streak": link to today's 5 practice questions.
export default function StreakCard() {
  const { user } = useAuth();
  if (user?.role === 'employer') return null;
  const daily = user?.prep?.daily;
  const streak = currentStreak(daily);
  const done = doneToday(daily);
  return (
    <Link to="/practice" className={`card streak-card${done ? ' done' : ''}`}>
      <span className="streak-ic"><Flame size={26} /></span>
      <span className="grow">
        <b>{streak ? `${streak} day streak` : 'Start your practice streak'}</b>
        {done ? 'Done for today. New questions tomorrow.' : `Today’s ${DAILY_COUNT} questions are ready. About 3 minutes.`}
      </span>
      <span className="streak-go">{done ? 'See' : 'Start'}<ArrowRight size={18} /></span>
    </Link>
  );
}
