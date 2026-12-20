import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LogIn, MessageSquareHeart, PenLine, Send, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { deleteMyReview, myReview, publicReviews, reviewSummary, saveReview } from '../lib/api';
import { ReviewCard, StarPicker, Stars } from '../components/Stars';
import Skeleton from '../components/Skeleton';

const PAGE = 12;
const MAX = 1000;

// Big average + a bar for each star count.
export function ReviewSummary({ sum }) {
  const total = sum?.count || 0;
  return (
    <div className="rw-sum">
      <div className="rw-avg">
        <b>{total ? Number(sum.avg).toFixed(1) : '–'}</b>
        <Stars value={Number(sum?.avg) || 0} size={20} />
        <small>{total ? `${total.toLocaleString('en-IN')} ${total === 1 ? 'review' : 'reviews'}` : 'No reviews yet'}</small>
      </div>
      <ul className="rw-bars" aria-label="Reviews by stars">
        {(sum?.stars || [0, 0, 0, 0, 0]).map((n, k) => (
          <li key={k}>
            <span>{5 - k}</span>
            <span className="rw-bar"><i style={{ width: total ? `${(n / total) * 100}%` : 0 }} /></span>
            <small>{n}</small>
          </li>
        ))}
      </ul>
    </div>
  );
}

function WriteReview({ user, onSaved }) {
  const { notify } = useAuth();
  const [mine, setMine] = useState(undefined); // undefined = loading, null = none
  const [editing, setEditing] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    myReview(user.id).then((r) => {
      if (!alive) return;
      setMine(r);
      setRating(r?.rating || 0);
      setComment(r?.comment || '');
    });
    return () => { alive = false; };
  }, [user.id]);

  const submit = async (e) => {
    e.preventDefault();
    if (!rating) { setError('Tap a star to give your rating.'); return; }
    setBusy(true); setError('');
    try {
      await saveReview(rating, comment.trim());
      setMine({ rating, comment: comment.trim(), hidden: mine?.hidden || false, updated_at: new Date().toISOString() });
      setEditing(false);
      notify(mine ? 'Your review is updated. Thank you!' : 'Thank you for your review!');
      onSaved();
    } catch (err) { setError(err.message); }
    setBusy(false);
  };

  const remove = async () => {
    if (!window.confirm('Delete your review?')) return;
    setBusy(true);
    try {
      await deleteMyReview();
      setMine(null); setRating(0); setComment('');
      notify('Your review is deleted.');
      onSaved();
    } catch (err) { notify(err.message); }
    setBusy(false);
  };

  if (mine === undefined) return <div className="card rw-write"><p className="muted" role="status">Loading…</p></div>;

  if (mine && !editing) {
    return (
      <div className="card rw-write rw-mine">
        <div className="rw-write-head">
          <span className="rw-write-ic"><MessageSquareHeart size={22} /></span>
          <div><h2>Your review</h2><p>Thank you for helping other students.</p></div>
        </div>
        <Stars value={mine.rating} size={22} />
        {mine.comment && <p className="review-text">“{mine.comment}”</p>}
        {mine.hidden && <p className="notice">Our team has hidden this review from the public list.</p>}
        <div className="rw-actions">
          <button type="button" className="btn ghost" onClick={() => setEditing(true)}><PenLine size={18} />Edit review</button>
          <button type="button" className="linkish danger" onClick={remove} disabled={busy}><Trash2 size={16} />Delete</button>
        </div>
      </div>
    );
  }

  return (
    <form className="card rw-write" onSubmit={submit} noValidate>
      <div className="rw-write-head">
        <span className="rw-write-ic"><MessageSquareHeart size={22} /></span>
        <div><h2>{mine ? 'Edit your review' : 'Rate JobNexa24'}</h2><p>How was your experience? Your review helps other students.</p></div>
      </div>
      <StarPicker value={rating} onChange={(n) => { setRating(n); setError(''); }} />
      <div className="field">
        <label htmlFor="rv-comment">Your review (optional)</label>
        <textarea id="rv-comment" rows={4} maxLength={MAX} value={comment} onChange={(e) => setComment(e.target.value)}
          placeholder="What did you like? What should we improve?" />
        <small className="hint">{comment.length} / {MAX} · Only your first name is shown.</small>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="rw-actions">
        <button type="submit" className="btn" disabled={busy}><Send size={18} />{busy ? 'Saving…' : mine ? 'Save changes' : 'Submit review'}</button>
        {mine && <button type="button" className="btn ghost" onClick={() => { setEditing(false); setRating(mine.rating); setComment(mine.comment); setError(''); }}>Cancel</button>}
      </div>
    </form>
  );
}

export default function Reviews() {
  const { user, loading } = useAuth();
  const [sum, setSum] = useState(null);
  const [list, setList] = useState(null);
  const [more, setMore] = useState(false);
  const [ready, setReady] = useState(true);

  const load = useCallback(async () => {
    const [s, l] = await Promise.all([reviewSummary(), publicReviews(PAGE, 0)]);
    if (s === null && l === null) { setReady(false); return; }
    setSum(s); setList(l || []); setMore((l || []).length === PAGE);
  }, []);
  useEffect(() => { load(); }, [load]);

  const loadMore = async () => {
    const l = (await publicReviews(PAGE, list.length)) || [];
    setList([...list, ...l]); setMore(l.length === PAGE);
  };

  const student = user && user.role !== 'employer';

  return (
    <>
      <div className="band">
        <div className="wrap band-in">
          <div><h1>Student reviews</h1><p>What students say about JobNexa24</p></div>
        </div>
      </div>
      <div className="wrap lift rw-page">
        {!ready ? <p className="notice">Reviews are not set up yet. Ask the admin to run supabase/reviews.sql.</p> : (
          <>
            <div className="rw-top">
              <div className="card"><ReviewSummary sum={sum} /></div>
              {loading ? null : student ? <WriteReview user={user} onSaved={load} /> : !user ? (
                <div className="card rw-write rw-guest">
                  <div className="rw-write-head">
                    <span className="rw-write-ic"><MessageSquareHeart size={22} /></span>
                    <div><h2>Rate JobNexa24</h2><p>Log in with your student account to write a review.</p></div>
                  </div>
                  <Link className="btn" to="/login" state={{ from: '/reviews' }}><LogIn size={18} />Log in to review</Link>
                </div>
              ) : null}
            </div>
            <div className="sec-head"><h2>Latest reviews</h2></div>
            {!list ? <Skeleton label="Loading reviews" count={3} />
              : list.length === 0 ? <p className="muted">No written reviews yet. Be the first to share your experience.</p>
                : (
                  <div className="review-grid">
                    {list.map((r, k) => <ReviewCard r={r} key={`${r.updated_at}-${k}`} />)}
                  </div>
                )}
            {more && <div className="rw-more"><button type="button" className="btn ghost" onClick={loadMore}>Show more reviews</button></div>}
          </>
        )}
      </div>
    </>
  );
}
