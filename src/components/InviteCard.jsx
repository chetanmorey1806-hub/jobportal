import { useEffect, useState } from 'react';
import { Award, Copy, UsersRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { myReferrals } from '../lib/api';
import WhatsAppIcon from './WhatsAppIcon';

// Badges by friends who joined with the student's link.
export const BADGES = [[1, 'Starter'], [5, 'Connector'], [10, 'Champion'], [25, 'Ambassador'], [50, 'Legend']];
export const badgeFor = (n) => [...BADGES].reverse().find(([min]) => n >= min)?.[1] || '';
export const inviteLink = (regNo) => `${window.location.origin}/register?ref=${encodeURIComponent(regNo)}`;

// Profile → "Invite friends": link, WhatsApp, how many joined and the badge.
export default function InviteCard() {
  const { user, notify } = useAuth();
  const [count, setCount] = useState(null);
  useEffect(() => { myReferrals().then(setCount); }, [user.id]);
  if (!user.regNo || count === null) return null; // no number yet, or supabase/experiences-invites.sql not run

  const link = inviteLink(user.regNo);
  const text = `I use JobNexa24 to find jobs, walk-in interviews and govt job updates. It is free. Join with my link:\n${link}`;
  const badge = badgeFor(count);
  const next = BADGES.find(([min]) => count < min);
  const prev = [...BADGES].reverse().find(([min]) => count >= min)?.[0] || 0;
  const copy = async () => {
    try { await navigator.clipboard.writeText(link); notify('Link copied'); } catch { notify('Copy failed. Press and hold the link to copy it.'); }
  };

  return (
    <section className="invite-card" aria-label="Invite friends">
      <div className="invite-head">
        <span className="invite-ic"><UsersRound size={22} /></span>
        <div>
          <b>Invite your friends</b>
          <small>Share your link. Friends who register with it are counted here, and you earn badges.</small>
        </div>
      </div>
      <div className="invite-link">
        <input readOnly value={link} aria-label="Your invite link" onFocus={(e) => e.target.select()} />
        <button type="button" className="btn ghost" onClick={copy}><Copy size={17} />Copy</button>
      </div>
      <div className="invite-actions">
        <a className="btn invite-wa" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={19} />Invite on WhatsApp</a>
      </div>
      <div className="invite-stat">
        <span className="invite-badge"><Award size={17} />{count} {count === 1 ? 'friend' : 'friends'} joined{badge ? ` · ${badge}` : ''}</span>
        {next && <span className="invite-bar" aria-hidden="true"><i style={{ width: `${((count - prev) / (next[0] - prev)) * 100}%` }} /></span>}
        {next && <small>{next[0] - count} more for the {next[1]} badge</small>}
      </div>
    </section>
  );
}
