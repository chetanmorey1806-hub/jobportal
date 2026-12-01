import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bookmark, CalendarCheck2, ChevronRight, CircleUserRound, ClipboardList, Crown, GraduationCap, House, LaptopMinimal, LogIn, LogOut, Menu, Search, Sparkles, UserRoundPlus, X } from 'lucide-react';
import { APP_NAME, SUBSCRIPTION_PRICE } from '../config';
import { useAuth } from '../context/AuthContext';

const GROUPS = [
  [null, [
    ['/', House, 'Home'],
    ['/jobs', Search, 'Find jobs'],
    ['/jobs?exp=fresher', GraduationCap, 'Fresher jobs'],
    ['/jobs?mode=Remote', LaptopMinimal, 'Work from home'],
    ['/interviews', CalendarCheck2, 'Interviews'],
    ['/prepare', Sparkles, 'Interview preparation'],
  ]],
  ['My account', [
    ['/my-jobs', ClipboardList, 'Applied jobs'],
    ['/my-jobs?tab=saved', Bookmark, 'Saved jobs'],
    ['/profile', CircleUserRound, 'Profile and resume'],
    ['/subscription', Crown, 'Subscription'],
  ]],
];

export default function MobileMenu({ from }) {
  const { user, premium, freeLeft, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const loc = useLocation();
  const here = loc.pathname + loc.search;

  // Native modal dialog: traps focus, closes on Esc, blocks the page behind it.
  useEffect(() => {
    const d = ref.current;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
    document.documentElement.classList.toggle('menu-open', open);
    return () => document.documentElement.classList.remove('menu-open');
  }, [open]);

  useEffect(() => { setOpen(false); }, [loc.key]);

  // Turning a phone or tablet to the wide layout hides the menu button, so close the menu too.
  useEffect(() => {
    const m = window.matchMedia('(min-width: 768px)');
    const on = () => m.matches && setOpen(false);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);

  const close = () => setOpen(false);
  const signOut = () => { logout(); window.location.assign('/'); };

  return (
    <>
      <button type="button" className="menu-btn" aria-label="Open menu" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
        <Menu size={24} strokeWidth={2} />
      </button>

      <dialog ref={ref} className="drawer" aria-label="Menu" onClose={close} onClick={(e) => e.target === ref.current && close()}>
        <div className="drawer-in">
          <div className="drawer-head">
            <div className="drawer-top">
              <b>{APP_NAME}</b>
              <button type="button" className="drawer-x" aria-label="Close menu" onClick={close}><X size={22} /></button>
            </div>
            {user ? (
              <Link to="/profile" className="drawer-user" onClick={close}>
                <span className="drawer-avatar" aria-hidden="true">{user.name.trim()[0].toUpperCase()}</span>
                <span className="drawer-who"><b>{user.name}</b><span>{premium ? 'Premium plan' : `${freeLeft} free direct applications left`}</span></span>
                <ChevronRight size={20} />
              </Link>
            ) : (
              <div className="drawer-auth">
                <Link to="/login" state={{ from }} className="btn line" onClick={close}><LogIn size={18} />Log in</Link>
                <Link to="/register" state={{ from }} className="btn gold-btn" onClick={close}><UserRoundPlus size={18} />Register</Link>
              </div>
            )}
          </div>

          <nav className="drawer-nav" aria-label="Menu">
            {GROUPS.map(([title, links]) => (
              <div className="drawer-group" key={title || 'main'}>
                {title && <p>{title}</p>}
                {links.map(([to, Icon, label]) => (
                  <Link key={to} to={to} className={here === to ? 'on' : ''} aria-current={here === to ? 'page' : undefined} onClick={close}>
                    <span className="drawer-ic"><Icon size={20} strokeWidth={1.9} /></span>
                    <span className="drawer-label">{label}</span>
                    {to === '/subscription' && !premium && <span className="drawer-tag">₹{SUBSCRIPTION_PRICE}</span>}
                    <ChevronRight size={18} className="drawer-go" />
                  </Link>
                ))}
              </div>
            ))}
          </nav>

          {user && <button type="button" className="drawer-out" onClick={signOut}><LogOut size={19} />Log out</button>}
        </div>
      </dialog>
    </>
  );
}
