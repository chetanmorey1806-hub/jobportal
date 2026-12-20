import { useCallback, useEffect, useState } from 'react';
import { Eye, EyeOff, Mail, MessageSquareText, Phone, Search, Star, ThumbsDown, Trash2 } from 'lucide-react';
import StatCard from '../../components/StatCard';
import WhatsAppIcon from '../../components/WhatsAppIcon';
import { Stars } from '../../components/Stars';
import { useAuth } from '../../context/AuthContext';
import { adminDeleteReview, adminReviews, reviewSummary, setReviewHidden } from '../../lib/api';
import { dateTime } from './AdminStudents';

const PAGE = 50;
const FILTERS = [['', 'All'], ['5', '5 ★'], ['4', '4 ★'], ['3', '3 ★'], ['2', '2 ★'], ['1', '1 ★'], ['hidden', 'Hidden']];

function ReviewRow({ r, onChange }) {
  const { notify } = useAuth();
  const [busy, setBusy] = useState(false);
  const run = async (fn, msg) => {
    setBusy(true);
    try { await fn(); notify(msg); onChange(); } catch (e) { notify(e.message); }
    setBusy(false);
  };
  const thanks = encodeURIComponent(`Hello *${r.name}*, thank you for reviewing *JobNexa24*! 🙏\nYour feedback helps us improve. — *Team JobNexa24*`);
  return (
    <article className={`card st-card ar-card${r.hidden ? ' ar-hidden' : ''}`}>
      <div className="st-top">
        <div>
          <Stars value={r.rating} size={18} />
          <h3>{r.name}{r.reg_no && <span className="reg-pill">{r.reg_no}</span>}{r.hidden && <span className="st-pill st-closed ar-pill">Hidden</span>}</h3>
          <p className="muted">{[r.city, `Reviewed ${dateTime(r.updated_at)}`].filter(Boolean).join(' · ')}</p>
        </div>
        <div className="st-actions">
          {r.mobile && <a className="st-icon wa" href={`https://wa.me/91${r.mobile}?text=${thanks}`} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${r.name}`} title="Message on WhatsApp"><WhatsAppIcon size={22} /></a>}
          {r.email && <a className="st-icon mail" href={`mailto:${r.email}?subject=${encodeURIComponent('Thank you for your review')}`} aria-label={`Email ${r.name}`} title="Send email"><Mail size={20} /></a>}
          {r.mobile && <a className="st-icon call" href={`tel:+91${r.mobile}`} aria-label={`Call ${r.name}`} title="Call"><Phone size={19} /></a>}
        </div>
      </div>
      {r.comment ? <p className="review-text">“{r.comment}”</p> : <p className="muted">Only a star rating, no comment.</p>}
      <div className="ar-actions">
        <button type="button" className="btn ghost small" disabled={busy}
          onClick={() => run(() => setReviewHidden(r.user_id, !r.hidden), r.hidden ? 'Review is visible again' : 'Review hidden from students')}>
          {r.hidden ? <><Eye size={16} />Show on site</> : <><EyeOff size={16} />Hide</>}
        </button>
        <button type="button" className="linkish danger" disabled={busy}
          onClick={() => window.confirm(`Delete the review by ${r.name}?`) && run(() => adminDeleteReview(r.user_id), 'Review deleted')}>
          <Trash2 size={16} />Delete
        </button>
      </div>
    </article>
  );
}

// Admin panel → Reviews
export default function AdminReviews() {
  const { notify } = useAuth();
  const [sum, setSum] = useState(null);
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const [list, setList] = useState(null);
  const [total, setTotal] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => { const t = setTimeout(() => setSearch(q.trim()), 300); return () => clearTimeout(t); }, [q]);

  const load = useCallback(async (offset) => {
    setBusy(true);
    try {
      const rows = await adminReviews(search, filter, PAGE, offset);
      setTotal(rows[0] ? Number(rows[0].total) : 0);
      setList((old) => (offset ? [...old, ...rows] : rows));
    } catch (e) {
      notify(/admin_reviews/.test(e.message) ? 'Reviews are not set up yet. Run supabase/reviews.sql in Supabase.' : e.message);
      setList([]);
    }
    setBusy(false);
  }, [search, filter, notify]);
  const refresh = useCallback(() => { reviewSummary().then(setSum); load(0); }, [load]);
  useEffect(() => { setList(null); refresh(); }, [refresh]);

  const low = sum ? sum.stars[3] + sum.stars[4] : 0;
  return (
    <>
      {sum && (
        <div className="emp-stats">
          <StatCard icon={Star} value={sum.count} label="Visible reviews" tone="gold" />
          <StatCard icon={MessageSquareText} value={Math.round(Number(sum.avg) * 10) / 10} label="Average stars" tone="green" />
          <StatCard icon={ThumbsDown} value={low} label="1 or 2 stars" tone="rose" />
        </div>
      )}
      <div className="st-bar">
        <label className="st-search">
          <Search size={18} aria-hidden="true" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, mobile, email, reg. no. or text" aria-label="Search reviews" />
        </label>
      </div>
      <div className="tabs ar-filter" role="group" aria-label="Filter reviews">
        {FILTERS.map(([v, t]) => <button key={v} type="button" aria-pressed={filter === v} onClick={() => setFilter(v)}>{t}</button>)}
      </div>
      {list && <p className="muted st-count">{total} {total === 1 ? 'review' : 'reviews'}, newest first</p>}
      {!list ? <p className="empty" role="status">Loading reviews…</p>
        : list.length === 0 ? <p className="muted">No reviews here yet.</p>
          : list.map((r) => <ReviewRow key={r.user_id} r={r} onChange={refresh} />)}
      {list && list.length < total && (
        <button type="button" className="btn ghost more" disabled={busy} onClick={() => load(list.length)}>{busy ? 'Loading…' : 'Show more reviews'}</button>
      )}
    </>
  );
}
