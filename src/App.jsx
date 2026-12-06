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
import { AppliedJobs, SavedJobs } from './pages/MyJobs';
import Subscription from './pages/Subscription';
import { SUBSCRIPTION_ENABLED } from './config';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Register from './pages/Register';
import ResetPassword from './pages/ResetPassword';
import GovtJobs from './pages/GovtJobs';
import ResumeBuilder from './pages/ResumeBuilder';

function Private({ children }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <p className="empty" role="status">Loading…</p>;
  return user ? children : <Navigate to="/login" replace state={{ from: loc.pathname + loc.search }} />;
}

// Login/register pages: once signed in, go back to where the student came from.
function Guest({ children }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <p className="empty" role="status">Loading…</p>;
  return user ? <Navigate to={loc.state?.from || '/'} replace /> : children;
}

function OldMyJobs() {
  const { search } = useLocation();
  return <Navigate to={new URLSearchParams(search).get('tab') === 'saved' ? '/saved-jobs' : '/applied-jobs'} replace />;
}

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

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
        <Route path="govt-jobs" element={<GovtJobs />} />
        <Route path="resume" element={<ResumeBuilder />} />
        <Route path="subscription" element={SUBSCRIPTION_ENABLED ? <Subscription /> : <Navigate to="/" replace />} />
        <Route path="applied-jobs" element={<Private><AppliedJobs /></Private>} />
        <Route path="saved-jobs" element={<Private><SavedJobs /></Private>} />
        {/* Old address: send ?tab=saved to Saved jobs, everything else to Applied jobs */}
        <Route path="my-jobs" element={<OldMyJobs />} />
        <Route path="profile" element={<Private><Profile /></Private>} />
        <Route path="login" element={<Guest><Login /></Guest>} />
        <Route path="reset-password" element={<ResetPassword />} />
        <Route path="register" element={<Guest><Register /></Guest>} />
        <Route path="*" element={
          <div className="wrap empty"><h1>Page not found</h1><Link className="btn" to="/">Go to home</Link></div>
        } />
      </Route>
    </Routes>
  );
}
