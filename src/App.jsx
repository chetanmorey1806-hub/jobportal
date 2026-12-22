import { useEffect } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import { useAuth } from './context/AuthContext';
import Home from './pages/Home';
import Jobs from './pages/Jobs';
import JobPage from './pages/JobPage';
import Interviews from './pages/Interviews';
import InterviewPage from './pages/InterviewPage';
import Prepare from './pages/Prepare';
import PrepTopic from './pages/PrepTopic';
import DailyPractice from './pages/DailyPractice';
import { AppliedJobs, SavedJobs } from './pages/MyJobs';
import Subscription from './pages/Subscription';
import { SUBSCRIPTION_ENABLED } from './config';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Register from './pages/Register';
import ResetPassword from './pages/ResetPassword';
import GovtJobs from './pages/GovtJobs';
import ResumeBuilder from './pages/ResumeBuilder';
import EmployerHome from './pages/employer/EmployerHome';
import EmployerRegister from './pages/employer/EmployerRegister';
import JobForm from './pages/employer/JobForm';
import Applicants from './pages/employer/Applicants';
import Candidates from './pages/employer/Candidates';
import CompanyProfile from './pages/employer/CompanyProfile';
import Admin from './pages/employer/Admin';
import Reviews from './pages/Reviews';
import Experiences from './pages/Experiences';
import Notifications from './pages/Notifications';
import Privacy from './pages/Privacy';
import DeleteAccount from './pages/DeleteAccount';

// Student pages. A company account is sent to its dashboard instead.
function Private({ children }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <p className="empty" role="status">Loading…</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname + loc.search }} />;
  return user.role === 'employer' ? <Navigate to="/employer" replace /> : children;
}

// Company pages. Logged-out visitors log in first; students see the "for companies" page.
function Employer({ children }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <p className="empty" role="status">Loading…</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname + loc.search }} />;
  return user.role === 'employer' ? children : <Navigate to="/employer" replace />;
}

function AdminOnly({ children }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <p className="empty" role="status">Loading…</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname + loc.search }} />;
  return user.isAdmin ? children : <div className="wrap empty"><h1>This page is for JobNexa24 admins only</h1><Link className="btn" to="/">Go to home</Link></div>;
}

// Login/register pages: once signed in, go back to where the student came from.
// Companies go to their dashboard unless they were already heading to a company page.
function Guest({ children }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <p className="empty" role="status">Loading…</p>;
  if (!user) return children;
  const from = loc.state?.from || '/';
  const to = user.role === 'employer' && !/^\/(employer|admin|jobs)/.test(from) ? '/employer' : from;
  return <Navigate to={to} replace />;
}

function OldMyJobs() {
  const { search } = useLocation();
  return <Navigate to={new URLSearchParams(search).get('tab') === 'saved' ? '/saved-jobs' : '/applied-jobs'} replace />;
}

export default function App() {
  const { pathname, search } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  // Remember who invited this visitor until they register and log in (see AuthContext).
  useEffect(() => {
    const ref = new URLSearchParams(search).get('ref');
    if (ref && /^JN24\d{2,7}$/i.test(ref)) localStorage.setItem('jn-ref', ref.toUpperCase());
  }, [search]);

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="jobs" element={<Jobs />} />
        <Route path="jobs/:id" element={<JobPage />} />
        <Route path="interviews" element={<Interviews />} />
        <Route path="interviews/:id" element={<Private><InterviewPage /></Private>} />
        <Route path="prepare" element={<Prepare />} />
        <Route path="prepare/:topic" element={<PrepTopic />} />
        <Route path="practice" element={<DailyPractice />} />
        <Route path="govt-jobs" element={<GovtJobs />} />
        <Route path="resume" element={<ResumeBuilder />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="delete-account" element={<DeleteAccount />} />
        <Route path="reviews" element={<Reviews />} />
        <Route path="experiences" element={<Experiences />} />
        <Route path="subscription" element={SUBSCRIPTION_ENABLED ? <Subscription /> : <Navigate to="/" replace />} />
        <Route path="applied-jobs" element={<Private><AppliedJobs /></Private>} />
        <Route path="notifications" element={<Private><Notifications /></Private>} />
        <Route path="saved-jobs" element={<Private><SavedJobs /></Private>} />
        {/* Old address: send ?tab=saved to Saved jobs, everything else to Applied jobs */}
        <Route path="my-jobs" element={<OldMyJobs />} />
        <Route path="profile" element={<Private><Profile /></Private>} />
        <Route path="login" element={<Guest><Login /></Guest>} />
        <Route path="reset-password" element={<ResetPassword />} />
        <Route path="register" element={<Guest><Register /></Guest>} />
        <Route path="employer" element={<EmployerHome />} />
        <Route path="employer/register" element={<Guest><EmployerRegister /></Guest>} />
        <Route path="employer/post" element={<Employer><JobForm /></Employer>} />
        <Route path="employer/candidates" element={<Employer><Candidates /></Employer>} />
        <Route path="employer/profile" element={<Employer><CompanyProfile /></Employer>} />
        <Route path="employer/jobs/:id" element={<Employer><Applicants /></Employer>} />
        <Route path="employer/jobs/:id/edit" element={<Employer><JobForm key="edit" /></Employer>} />
        <Route path="admin" element={<AdminOnly><Admin /></AdminOnly>} />
        <Route path="*" element={
          <div className="wrap empty"><h1>Page not found</h1><Link className="btn" to="/">Go to home</Link></div>
        } />
      </Route>
    </Routes>
  );
}
