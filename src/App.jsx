import { useEffect } from 'react';
import { lazyPage } from './lib/lazyPage';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import { useAuth } from './context/AuthContext';
import Home from './pages/Home';
import { SUBSCRIPTION_ENABLED } from './config';
const Jobs = lazyPage(() => import('./pages/Jobs'));
const JobPage = lazyPage(() => import('./pages/JobPage'));
const Interviews = lazyPage(() => import('./pages/Interviews'));
const InterviewPage = lazyPage(() => import('./pages/InterviewPage'));
const Prepare = lazyPage(() => import('./pages/Prepare'));
const PrepTopic = lazyPage(() => import('./pages/PrepTopic'));
const DailyPractice = lazyPage(() => import('./pages/DailyPractice'));
const AppliedJobs = lazyPage(() => import('./pages/MyJobs').then((m) => ({ default: m.AppliedJobs })));
const SavedJobs = lazyPage(() => import('./pages/MyJobs').then((m) => ({ default: m.SavedJobs })));
const Subscription = lazyPage(() => import('./pages/Subscription'));
const Profile = lazyPage(() => import('./pages/Profile'));
const Login = lazyPage(() => import('./pages/Login'));
const Register = lazyPage(() => import('./pages/Register'));
const ResetPassword = lazyPage(() => import('./pages/ResetPassword'));
const GovtJobs = lazyPage(() => import('./pages/GovtJobs'));
const ResumeBuilder = lazyPage(() => import('./pages/ResumeBuilder'));
const EmployerHome = lazyPage(() => import('./pages/employer/EmployerHome'));
const EmployerRegister = lazyPage(() => import('./pages/employer/EmployerRegister'));
const JobForm = lazyPage(() => import('./pages/employer/JobForm'));
const Applicants = lazyPage(() => import('./pages/employer/Applicants'));
const Candidates = lazyPage(() => import('./pages/employer/Candidates'));
const CompanyProfile = lazyPage(() => import('./pages/employer/CompanyProfile'));
const Admin = lazyPage(() => import('./pages/employer/Admin'));
const Reviews = lazyPage(() => import('./pages/Reviews'));
const Experiences = lazyPage(() => import('./pages/Experiences'));
const Notifications = lazyPage(() => import('./pages/Notifications'));
const Privacy = lazyPage(() => import('./pages/Privacy'));
const Company = lazyPage(() => import('./pages/Company'));
const DeleteAccount = lazyPage(() => import('./pages/DeleteAccount'));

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
        <Route path="company/:name" element={<Company />} />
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
