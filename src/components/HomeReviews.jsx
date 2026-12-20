import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, PenLine } from 'lucide-react';
import { publicReviews, reviewSummary } from '../lib/api';
import { ReviewCard, Stars } from './Stars';

// "What students say" on the home page. Hidden until there is at least one written review.
export default function HomeReviews() {
  const [sum, setSum] = useState(null);
  const [list, setList] = useState([]);
  useEffect(() => {
    let alive = true;
    Promise.all([reviewSummary(), publicReviews(6, 0)]).then(([s, l]) => {
      if (alive) { setSum(s); setList(l || []); }
    });
    return () => { alive = false; };
  }, []);
  if (!sum?.count || !list.length) return null;
  return (
    <section className="home-reviews">
      <div className="sec-head">
        <h2>What students say</h2>
        <Link to="/reviews">See all<ArrowRight size={17} /></Link>
      </div>
      <div className="hr-score">
        <b>{Number(sum.avg).toFixed(1)}</b>
        <Stars value={Number(sum.avg)} size={18} />
        <span>{sum.count.toLocaleString('en-IN')} {sum.count === 1 ? 'review' : 'reviews'}</span>
        <Link className="hr-write" to="/reviews"><PenLine size={15} />Write a review</Link>
      </div>
      <div className="review-grid">{list.map((r, k) => <ReviewCard r={r} key={`${r.updated_at}-${k}`} />)}</div>
    </section>
  );
}
