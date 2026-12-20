import { Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { matchScore } from '../lib/match';

// "85% match" on a job card, for students whose profile lists skills. Weak matches show nothing.
export default function MatchBadge({ job }) {
  const { user } = useAuth();
  const score = matchScore(job, user);
  if (score == null || score < 50) return null;
  const tone = score >= 75 ? 'great' : 'good';
  return (
    <span className={`match match-${tone}`} title="Based on your skills, city, experience and education">
      <Sparkles size={13} aria-hidden="true" />{score}% match
    </span>
  );
}
