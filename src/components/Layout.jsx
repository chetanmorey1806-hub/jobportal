import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { CalendarCheck2, ClipboardList, Crown, House, Search, Sparkles } from 'lucide-react';
import { APP_NAME, SUBSCRIPTION_PRICE } from '../config';
import { useAuth } from '../context/AuthContext';
import LangButton from './LangButton';
import MobileMenu from './MobileMenu';
import { useLang } from '../i18n';
import { useScrollDir } from '../lib/useScrollDir';
import './nav.css';

const TABS = [
  ['/', House, 'tab.home'],
  ['/jobs', Search, 'tab.jobs'],
  ['/interviews', CalendarCheck2, 'tab.interviews'],
  ['/prepare', Sparkles, 'tab.prepare'],
  ['/my-jobs', ClipboardList, 'tab.myJobs'],
];

function Logo() {
  return (
    <Link to="/" className="logo" aria-label={`${APP_NAME} home`}>
      <img className="logo-img" src="/logo.png" alt="" width="29" height="36" />{APP_NAME}
    </Link>
  );
}

export default function Layout() {
  const { user, loading, premium, freeLeft, toast } = useAuth();
  const { t } = useLang();
  const loc = useLocation();
  // Keep the return address when moving between login and register.
  const authPage = ['/login', '/register'].includes(loc.pathname);
  const from = loc.state?.from || (authPage ? '/' : loc.pathname + loc.search);
  const scroll = useScrollDir();
  // Which bottom tab is active, so the highlight can slide to it.
  const active = TABS.findIndex(([to]) => (to === '/' ? loc.pathname === '/' : loc.pathname === to || loc.pathname.startsWith(`${to}/`)));
  // Always show the bar again when the page changes.
  useEffect(() => { document.documentElement.classList.remove('nav-tucked'); }, [loc.pathname]);
  useEffect(() => { document.documentElement.classList.toggle('nav-tucked', scroll.dir === 'down'); }, [scroll.dir]);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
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
          <NavLink to="/my-jobs">{t('nav.myJobs')}</NavLink>
        </nav>
        <div className="top-right">
          <LangButton />
          {!loading && (!user || !premium) && (
            <Link to="/subscription" className={`plan-pill ${user ? '' : 'guest'}`}>
              <Crown size={16} />
              {user ? t('plan.left', { n: freeLeft }) : t('plan.price', { n: SUBSCRIPTION_PRICE })}
            </Link>
          )}
          {user && premium && <Link to="/subscription" className="plan-pill gold"><Crown size={16} />{t('plan.premium')}</Link>}
          {loading ? null : user ? (
            <Link to="/profile" className="avatar" aria-label={t('nav.profile')}>{user.name.trim()[0].toUpperCase()}</Link>
          ) : (
            <>
              <Link to="/login" state={{ from }} className="link-strong">{t('auth.login')}</Link>
              <Link to="/register" state={{ from }} className="btn small">{t('auth.register')}</Link>
            </>
          )}
        </div>
      </header>

      <main id="main"><Outlet /></main>

      <footer className="foot">
        <span>© {new Date().getFullYear()} {APP_NAME}</span>
        <Link to="/jobs">{t('nav.jobs')}</Link>
        <Link to="/govt-jobs">{t('nav.govt')}</Link>
        <Link to="/interviews">{t('nav.interviews')}</Link>
        <Link to="/prepare">{t('menu.prepare')}</Link>
        <Link to="/resume">{t('nav.resume')}</Link>
        <Link to="/subscription">{t('menu.subscription')}</Link>
      </footer>

      {!authPage && (
        <nav className="bottom-nav" aria-label="Quick links" style={{ '--i': Math.max(active, 0), '--n': TABS.length }} data-active={active >= 0 || undefined}>
          <span className="tab-glider" aria-hidden="true" />
          {TABS.map(([to, Icon, label]) => (
            <NavLink key={to} to={to} end={to === '/'}><span className="tab-ic"><Icon size={21} strokeWidth={1.9} /></span>{t(label)}</NavLink>
          ))}
        </nav>
      )}

      <div role="status" aria-live="polite">{toast && <div className="toast" key={toast.at}>{toast.text}</div>}</div>
    </>
  );
}
