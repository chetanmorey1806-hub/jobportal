import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Bookmark, BriefcaseBusiness, CalendarDays, Crown, House, Search, UserRound } from 'lucide-react';
import { APP_NAME, SUBSCRIPTION_PRICE } from '../config';
import { useAuth } from '../context/AuthContext';

function Logo() {
  return (
    <Link to="/" className="logo" aria-label={`${APP_NAME} home`}>
      <span className="logo-mark"><BriefcaseBusiness size={18} /></span>{APP_NAME}
    </Link>
  );
}

export default function Layout() {
  const { user, premium, freeLeft, toast } = useAuth();
  const loc = useLocation();
  // Keep the return address when moving between login and register.
  const from = loc.state?.from || (['/login', '/register'].includes(loc.pathname) ? '/' : loc.pathname + loc.search);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="top">
        <Logo />
        <nav className="top-nav" aria-label="Main">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/jobs">Find jobs</NavLink>
          <NavLink to="/interviews">Interviews</NavLink>
          <NavLink to="/my-jobs">My jobs</NavLink>
        </nav>
        <div className="top-right">
          {(!user || !premium) && (
            <Link to="/subscription" className="plan-pill">
              <Crown size={16} />
              {user ? `${freeLeft} free left` : `₹${SUBSCRIPTION_PRICE} plan`}
            </Link>
          )}
          {user && premium && <Link to="/subscription" className="plan-pill gold"><Crown size={16} />Premium</Link>}
          {user ? (
            <Link to="/profile" className="avatar" aria-label="My profile">{user.name.trim()[0].toUpperCase()}</Link>
          ) : (
            <>
              <Link to="/login" state={{ from }} className="link-strong">Log in</Link>
              <Link to="/register" state={{ from }} className="btn small only-wide">Register</Link>
            </>
          )}
        </div>
      </header>

      <main id="main"><Outlet /></main>

      <footer className="foot">
        <span>© {new Date().getFullYear()} {APP_NAME}</span>
        <Link to="/jobs">Jobs</Link>
        <Link to="/interviews">Interviews</Link>
        <Link to="/subscription">Subscription</Link>
      </footer>

      <nav className="bottom-nav" aria-label="Mobile">
        <NavLink to="/" end><House size={21} />Home</NavLink>
        <NavLink to="/jobs"><Search size={21} />Jobs</NavLink>
        <NavLink to="/interviews"><CalendarDays size={21} />Interviews</NavLink>
        <NavLink to="/my-jobs"><Bookmark size={21} />My jobs</NavLink>
        <NavLink to="/profile"><UserRound size={21} />Profile</NavLink>
      </nav>

      <div role="status" aria-live="polite">{toast && <div className="toast" key={toast.at}>{toast.text}</div>}</div>
    </>
  );
}
