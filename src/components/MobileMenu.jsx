import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, Bookmark, Building2, CirclePlus, LayoutDashboard, ShieldCheck, CalendarCheck2, ChevronRight, CircleUserRound, ClipboardList, Crown, Download, FileText, GraduationCap, House, Landmark, LaptopMinimal, LogIn, LogOut, Search, BookOpen, UserRoundPlus, X, Mail, Star, MessagesSquare } from 'lucide-react';
import { SUBSCRIPTION_ENABLED, SUBSCRIPTION_PRICE, SUPPORT_EMAIL  } from '../config';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../i18n';
import { useInstall } from '../lib/useInstall';
import BrandName from './BrandName';

const GROUPS = [
  [null, [
    ['/', House, 'nav.home'],
    ['/jobs', Search, 'nav.jobs'],
    ['/govt-jobs', Landmark, 'nav.govt'],
    ['/jobs?exp=fresher', GraduationCap, 'menu.fresher'],
    ['/jobs?mode=Remote', LaptopMinimal, 'menu.remote'],
    ['/interviews', CalendarCheck2, 'nav.interviews'],
    ['/experiences', MessagesSquare, 'Interview experiences'],
    ['/prepare',  BookOpen, 'menu.prepare'],
    ['/resume', FileText, 'nav.resume'],
    ['/reviews', Star, 'Student reviews'],
  ]],
  ['menu.account', [
    ['/applied-jobs', ClipboardList, 'menu.applied'],
    ['/saved-jobs', Bookmark, 'menu.saved'],
    ['/notifications', Bell, 'Job alerts'],
    ['/profile', CircleUserRound, 'menu.profile'],
    ...(SUBSCRIPTION_ENABLED ? [['/subscription', Crown, 'menu.subscription']] : []),
  ]],
];
// Company accounts see their own pages instead of the student ones. Guests get a link for companies.
const EMPLOYER_GROUP = ['Company', [
  ['/employer', LayoutDashboard, 'Dashboard'],
  ['/employer/post', CirclePlus, 'Post a job'],
  ['/employer/profile', Building2, 'Company details'],
]];
const GUEST_GROUP = ['Companies', [['/employer', Building2, 'For employers: post a job']]];
const ADMIN_LINK = ['/admin', ShieldCheck, 'Admin panel'];

function groupsFor(user) {
  if (!user) return [GROUPS[0], GUEST_GROUP];
  const [main, account] = GROUPS;
  const mine = user.role === 'employer' ? EMPLOYER_GROUP : account;
  return [main, user.isAdmin ? [mine[0], [...mine[1], ADMIN_LINK]] : mine];
}

export default function MobileMenu({ from }) {
  const { user, loading, premium, freeLeft, logout } = useAuth();
  const { t } = useLang();
  const app = useInstall();
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const ref = useRef(null);
  const loc = useLocation();
  const here = loc.pathname + loc.search;

  // Native modal dialog: traps focus, closes on Esc, blocks the page behind it.
  useEffect(() => {
    const d = ref.current;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
    if (!open) setClosing(false);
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

  // Slide out first, then close the dialog (instant when the student prefers less motion).
  const close = () => {
    if (!open || closing) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setOpen(false); return; }
    setClosing(true);
    setTimeout(() => setOpen(false), 200);
  };
  const signOut = async () => { await logout(); window.location.assign('/'); };

  return (
    <>
      <button type="button" className="menu-btn" aria-label={t('menu.open')} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
        <span className="burger" aria-hidden="true"><i /><i /><i /></span>
      </button>

      <dialog ref={ref} className={`drawer ${closing ? 'closing' : ''}`} aria-label="Menu" onClose={() => setOpen(false)} onCancel={(e) => { e.preventDefault(); close(); }} onClick={(e) => e.target === ref.current && close()}>
        <div className="drawer-in">
          <div className="drawer-head">
            <div className="drawer-top">
              <b className="drawer-brand"><img src="/logo-white.png" alt="" width="26" height="32" /><BrandName /></b>
              <button type="button" className="drawer-x" aria-label={t('menu.close')} onClick={close}><X size={22} /></button>
            </div>
            {user ? (
              <Link to={user.role === 'employer' ? '/employer' : '/profile'} className="drawer-user" onClick={close}>
                <span className="drawer-avatar" aria-hidden="true">{user.name.trim()[0].toUpperCase()}</span>
                <span className="drawer-who"><b>{user.role === 'employer' ? user.company : user.name}</b><span>{user.role === 'employer' ? 'Company account' : user.regNo ? `Reg. no. ${user.regNo}` : SUBSCRIPTION_ENABLED ? (premium ? t('plan.premiumPlan') : t('plan.freeLeftLong', { n: freeLeft })) : 'Free account'}</span></span>
                <ChevronRight size={20} />
              </Link>
            ) : loading ? null : (
              <div className="drawer-auth">
                <Link to="/login" state={{ from }} className="btn line" onClick={close}><LogIn size={18} />{t('auth.login')}</Link>
                <Link to="/register" state={{ from }} className="btn gold-btn" onClick={close}><UserRoundPlus size={18} />{t('auth.register')}</Link>
              </div>
            )}
          </div>

          <nav className="drawer-nav" aria-label="Menu">
            {groupsFor(loading ? null : user).map(([title, links]) => (
              <div className="drawer-group" key={title || 'main'}>
                {title && <p>{t(title)}</p>}
                
{links.map(([to, Icon, label], i) => {
  const isSubscription = to === '/subscription';

  return (
    <Link
      key={to}
      to={to}
      style={{ '--d': i }}
      className={`${here === to ? 'on' : ''} ${isSubscription ? 'subscription-menu' : ''}`}
      aria-current={here === to ? 'page' : undefined}
      onClick={close}
    >
     <span
  className="drawer-ic"
  style={isSubscription ? {
    color: '#D99A00',
    background: '#FFF0C2',
    border: '1px solid #E5AE32'
  } : undefined}
>
  <Icon
    size={20}
    strokeWidth={2.5}
    fill={isSubscription ? '#D99A00' : 'none'}
    color={isSubscription ? '#D99A00' : 'currentColor'}
  />
</span>

      <span
        className="drawer-label"
        style={isSubscription ? {
          color: '#00000',
          fontWeight: 700
        } : undefined}
      >
        {t(label)}
      </span>

      {isSubscription && !premium && (
        <span
          className="drawer-tag"
          style={{
            backgroundColor: '#DCFCE7',
            color: '#15803D',
            fontWeight: 700,
            borderRadius: '20px',
            padding: '4px 10px'
          }}
        >
          ₹{SUBSCRIPTION_PRICE}
        </span>
      )}

      <ChevronRight
        size={18}
        className="drawer-go"
        style={isSubscription ? { color: '#706e6b' } : undefined}
      />
    </Link>
  );
})}

              </div>
            ))}
          </nav>

          {app.can && (
            <div className="drawer-extra">
              <button type="button" className="btn line" onClick={app.install}><Download size={18} />{t('pwa.install')}</button>
            </div>
          )}
          <a className="drawer-hint" href={`mailto:${SUPPORT_EMAIL}`}><Mail size={15} /> Support: {SUPPORT_EMAIL}</a>
          {app.ios && <p className="drawer-hint">{t('pwa.ios')}</p>}
          {user && <button type="button" className="drawer-out" onClick={signOut}><LogOut size={19} />{t('auth.logout')}</button>}
        </div>
      </dialog>
    </>
  );
}
