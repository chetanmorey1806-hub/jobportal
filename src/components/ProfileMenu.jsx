import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, Bookmark, Building2, ChevronDown, CirclePlus, CircleUserRound, ClipboardList, Crown, LayoutDashboard, LogOut, ShieldCheck, Star, UserRoundSearch } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SUBSCRIPTION_ENABLED } from '../config';

// Avatar in the header: opens a small menu with the account pages and Log out.
export default function ProfileMenu() {
  const { user, premium, freeLeft, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const loc = useLocation();

  useEffect(() => { setOpen(false); }, [loc.key]);
  useEffect(() => {
    if (!open) return undefined;
    const outside = (e) => { if (!box.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') { setOpen(false); box.current?.querySelector('button')?.focus(); } };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', esc); };
  }, [open]);

  const signOut = async () => { await logout(); window.location.assign('/'); };
  const employer = user.role === 'employer';
  const first = employer ? user.company : user.name.trim().split(/\s+/)[0];

  return (
    <div className="pmenu" ref={box}>
      <button type="button" className="pmenu-btn" aria-haspopup="menu" aria-expanded={open} aria-label="Account menu" onClick={() => setOpen(!open)}>
        <span className="avatar" aria-hidden="true">{first.trim()[0].toUpperCase()}</span>
        <ChevronDown size={16} className="pmenu-chev" />
      </button>
      {open && (
        <div className="pmenu-pop" role="menu">
          <div className="pmenu-head">
            <b>{first}</b>
            <span>{user.email}</span>
            {user.regNo && <small className="pmenu-reg">Reg. no. <b>{user.regNo}</b></small>}
            {employer && <small>Company account · {user.contactName}</small>}
            {SUBSCRIPTION_ENABLED && !employer && <small>{premium ? 'Premium plan' : `${freeLeft} free applications left`}</small>}
          </div>
          {employer ? (
            <>
              <Link role="menuitem" to="/employer"><LayoutDashboard size={18} />Dashboard</Link>
              <Link role="menuitem" to="/employer/post"><CirclePlus size={18} />Post a job</Link>
              <Link role="menuitem" to="/employer/candidates"><UserRoundSearch size={18} />Find students</Link>
              <Link role="menuitem" to="/employer/profile"><Building2 size={18} />Company details</Link>
            </>
          ) : (
            <>
              <Link role="menuitem" to="/profile"><CircleUserRound size={18} />My profile</Link>
              <Link role="menuitem" to="/applied-jobs"><ClipboardList size={18} />Applied jobs</Link>
              <Link role="menuitem" to="/saved-jobs"><Bookmark size={18} />Saved jobs</Link>
              <Link role="menuitem" to="/notifications"><Bell size={18} />Job alerts</Link>
              <Link role="menuitem" to="/reviews"><Star size={18} />Rate JobNexa24</Link>
              {SUBSCRIPTION_ENABLED && (
                <Link role="menuitem" to="/subscription">
                  <Crown size={18} color="#FFD700" fill="#FFD700" strokeWidth={2} />
                  Subscription
                </Link>
              )}
            </>
          )}
          {user.isAdmin && <Link role="menuitem" to="/admin"><ShieldCheck size={18} />Admin panel</Link>}
          <button type="button" role="menuitem" className="pmenu-out" onClick={signOut}><LogOut size={18} />Log out</button>
        </div>
      )}
    </div>
  );
}
