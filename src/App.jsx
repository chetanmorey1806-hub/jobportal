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
import MyJobs from './pages/MyJobs';
import Subscription from './pages/Subscription';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Register from './pages/Register';

function Private({ children }) {
  const { user } = useAuth();
  const loc = useLocation();
  return user ? children : <Navigate to="/login" replace state={{ from: loc.pathname + loc.search }} />;
}

// Login/register pages: once signed in, go back to where the student came from.
function Guest({ children }) {
  const { user } = useAuth();
  const loc = useLocation();
  return user ? <Navigate to={loc.state?.from || '/'} replace /> : children;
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
        <Route path="subscription" element={<Subscription />} />
        <Route path="my-jobs" element={<Private><MyJobs /></Private>} />
        <Route path="profile" element={<Private><Profile /></Private>} />
        <Route path="login" element={<Guest><Login /></Guest>} />
        <Route path="register" element={<Guest><Register /></Guest>} />
        <Route path="*" element={
          <div className="wrap empty"><h1>Page not found</h1><Link className="btn" to="/">Go to home</Link></div>
        } />
      </Route>
    </Routes>
  );
}
