import { Suspense, useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ArrowLeft, CalendarCheck2, Crown, House, Landmark, Search, BookOpen } from 'lucide-react';
import { APP_NAME,SUBSCRIPTION_ENABLED, SUBSCRIPTION_PRICE, SUPPORT_EMAIL, TAGLINE } from '../config';
import { useAuth } from '../context/AuthContext';
import BrandName from './BrandName';
import MobileMenu from './MobileMenu';
import ProfileMenu from './ProfileMenu';
import NotificationBell from './NotificationBell';
import ScrollExtras from './ScrollExtras';
import Skeleton from './Skeleton';
import PageError from './PageError';
import ThemeToggle from './ThemeToggle';
import OfflineBanner from './OfflineBanner';
import { buzz } from '../lib/haptic';
import { useLang } from '../i18n';
import { useScrollDir } from '../lib/useScrollDir';
import { useReveal } from '../lib/useReveal';
import './nav.css';
const TABS = [
  ['/', House, 'tab.home'],
  ['/jobs', Search, 'tab.jobs'],
  ['/interviews', CalendarCheck2, 'tab.interviews'],
  ['/govt-jobs', Landmark, 'tab.govt'],
  ['/prepare', BookOpen, 'tab.prepare'],
];

function Logo() {
  return (
    <Link to="/" className="logo" aria-label={`${APP_NAME} home`}>
      <img className="logo-img" src="/logo.png" alt="" width="29" height="36" /><BrandName />
    </Link>
  );
}

export default function Layout() {
  const { user, loading, premium, freeLeft, toast } = useAuth();
  const { t } = useLang();
  const loc = useLocation();
  // Keep the return address when moving between login and register.
  const authPage = ['/login', '/register', '/employer/register'].includes(loc.pathname);
  // Log in, register and password pages get a simple header with only the logo: nothing to distract.
  const focusPage = authPage || loc.pathname === '/reset-password';
  const from = loc.state?.from || (authPage ? '/' : loc.pathname + loc.search);
  const scroll = useScrollDir();
  useReveal(loc.pathname);
  // Which bottom tab is active, so the highlight can slide to it.
  const active = TABS.findIndex(([to]) => (to === '/' ? loc.pathname === '/' : loc.pathname === to || loc.pathname.startsWith(`${to}/`)));
  // Always show the bar again when the page changes.
  useEffect(() => { document.documentElement.classList.remove('nav-tucked'); }, [loc.pathname]);
  useEffect(() => { document.documentElement.classList.toggle('nav-tucked', scroll.dir === 'down'); }, [scroll.dir]);
  // Once the first page is up, quietly download the bottom-tab pages so tapping a tab opens at once.
  useEffect(() => {
    const go = () => ['Jobs', 'Interviews', 'GovtJobs', 'Prepare', 'JobPage', 'Login'].forEach((n) => import(`../pages/${n}.jsx`).catch(() => {}));
    const id = window.requestIdleCallback ? requestIdleCallback(go, { timeout: 3000 }) : setTimeout(go, 1500);
    return () => (window.cancelIdleCallback ? cancelIdleCallback(id) : clearTimeout(id));
  }, []);
  // New page: content fades in softly (restart the animation without remounting the page).
  const mainRef = useRef(null);
  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;
    el.classList.remove('page-in');
    void el.offsetWidth;
    el.classList.add('page-in');
  }, [loc.pathname]);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      {focusPage ? (
        <header className="top top-simple">
          <Logo />
          <Link to="/" className="back-home"><ArrowLeft size={18} />{t('nav.backHome')}</Link>
        </header>
      ) : (
      <header className={`top ${scroll.top ? '' : 'scrolled'}`}>
        <MobileMenu from={from} />
        <Logo />
        <nav className="top-nav" aria-label="Main">
          <NavLink to="/" end>{t('nav.home')}</NavLink>
          <NavLink to="/jobs">{t('nav.jobs')}</NavLink>
          <NavLink to="/govt-jobs" className="nav-lg">{t('nav.govt')}</NavLink>
          <NavLink to="/interviews">{t('nav.interviews')}</NavLink>
          <NavLink to="/prepare">{t('nav.prepare')}</NavLink>
          <NavLink to="/resume" className="nav-xl">{t('nav.resume')}</NavLink>
        </nav>
        <div className="top-right">
          <ThemeToggle />
          {SUBSCRIPTION_ENABLED && !loading && (!user || !premium) && (
            <Link to="/subscription" className={`plan-pill ${user ? '' : 'guest'}`}>
              <Crown size={16} color="#FFD700" fill="#FFD700" strokeWidth={2} />
              {user ? t('plan.left', { n: freeLeft }) : t('plan.price', { n: SUBSCRIPTION_PRICE })}
            </Link>
          )}
{SUBSCRIPTION_ENABLED && user && premium && (
  <Link to="/subscription" className="plan-pill gold">
    <Crown size={16} color="#FFD700" fill="#FFD700" strokeWidth={2} />
    {t('plan.premium')}
  </Link>
)}
          {loading ? null : user ? (
            <>
              {user.role === 'student' && <NotificationBell userId={user.id} />}
              <ProfileMenu />
            </>
          ) : (
            <>
              <Link to="/employer" className="link-strong for-emp">For employers</Link>
              <Link to="/login" state={{ from }} className="btn small">{t('auth.login')}</Link>
            { /* <Link to="/register" state={{ from }} className="btn small">{t('auth.register')}</Link> */}
            </>
          )}
        </div>
      </header>
      )}

      <main id="main" ref={mainRef} tabIndex={-1} className={focusPage ? 'main-focus' : undefined}><PageError key={loc.pathname}><Suspense fallback={<Skeleton />}><Outlet /></Suspense></PageError></main>

      {!focusPage && <footer className="foot">
        <span>© {new Date().getFullYear()} {APP_NAME}. {TAGLINE}</span>
        <Link to="/jobs">{t('nav.jobs')}</Link>
        <Link to="/govt-jobs">{t('nav.govt')}</Link>
        <Link to="/interviews">{t('nav.interviews')}</Link>
        <Link to="/prepare">{t('menu.prepare')}</Link>
        <Link to="/resume">{t('nav.resume')}</Link>
        {SUBSCRIPTION_ENABLED && <Link to="/subscription">{t('menu.subscription')}</Link>}
        <Link to="/experiences">Interview experiences</Link>
        <Link to="/reviews">Student reviews</Link>
        <Link to="/employer">For employers: post a job</Link>
        <Link to="/privacy">Privacy Policy</Link>
        <Link to="/delete-account">Delete account</Link>
        <a href={`mailto:${SUPPORT_EMAIL}`}>Support: {SUPPORT_EMAIL}</a>
      </footer>}

      {!focusPage && (
        <nav className="bottom-nav" aria-label="Quick links" style={{ '--i': Math.max(active, 0), '--n': TABS.length }} data-active={active >= 0 || undefined}>
          <span className="tab-glider" aria-hidden="true" />
          {TABS.map(([to, Icon, label]) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={() => buzz('tap')}><span className="tab-ic"><Icon size={21} strokeWidth={1.9} /></span>{t(label)}</NavLink>
          ))}
        </nav>
      )}

      {!focusPage && <ScrollExtras />}
      <OfflineBanner />

      <div role="status" aria-live="polite">{toast && <div className="toast" key={toast.at}>{toast.text}</div>}</div>
    </>
  );
}
