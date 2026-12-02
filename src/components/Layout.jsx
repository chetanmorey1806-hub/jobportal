import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { BriefcaseBusiness, CalendarCheck2, ClipboardList, Crown, House, Search, Sparkles } from 'lucide-react';
import { APP_NAME, SUBSCRIPTION_PRICE } from '../config';
import { useAuth } from '../context/AuthContext';
import LangButton from './LangButton';
import MobileMenu from './MobileMenu';
import { useLang } from '../i18n';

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
      <span className="logo-mark"><BriefcaseBusiness size={18} /></span>{APP_NAME}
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

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="top">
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
        <nav className="bottom-nav" aria-label="Quick links">
          {TABS.map(([to, Icon, label]) => (
            <NavLink key={to} to={to} end={to === '/'}><span className="tab-ic"><Icon size={21} strokeWidth={1.9} /></span>{t(label)}</NavLink>
          ))}
        </nav>
      )}

      <div role="status" aria-live="polite">{toast && <div className="toast" key={toast.at}>{toast.text}</div>}</div>
    </>
  );
}
