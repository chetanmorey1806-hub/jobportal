import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import JobCard from '../components/JobCard';
import InterviewCard from '../components/InterviewCard';
import SearchBar from '../components/SearchBar';
import { FREE_APPLICATIONS, SUBSCRIPTION_DAYS, SUBSCRIPTION_PRICE, UPCOMING_DAYS } from '../config';
import { useAuth } from '../context/AuthContext';
import { categories, jobs } from '../data/jobs';
import { daysFromToday } from '../lib/dates';

export default function Home() {
  const { user, premium, freeLeft } = useAuth();
  const today = jobs.filter((j) => daysFromToday(j.interview.date) === 0);
  const upcoming = jobs.filter((j) => { const n = daysFromToday(j.interview.date); return n > 0 && n <= UPCOMING_DAYS; });
  const latest = [...jobs].sort((a, b) => a.postedDaysAgo - b.postedDaysAgo).slice(0, 9);

  return (
    <>
      <div className="hero">
        <h1>Find your first job</h1>
        <SearchBar />
        {!user && <p className="hero-note"><Link to="/register">Create your account</Link> and apply to {FREE_APPLICATIONS} openings free</p>}
      </div>
      <div className="wrap">
        {!premium && (
          <div className="banner">
            <p><b>{user ? `${freeLeft} of ${FREE_APPLICATIONS} free applications left` : `First ${FREE_APPLICATIONS} applications are free`}</b>
              <span>After that, ₹{SUBSCRIPTION_PRICE} for {SUBSCRIPTION_DAYS} days of unlimited applications</span></p>
            <Link className="btn ghost" to="/subscription">See plan</Link>
          </div>
        )}

        <section>
          <div className="sec-head">
            <h2>Today’s interviews <span className="count">{today.length}</span></h2>
            <Link to="/interviews?tab=upcoming">Upcoming {UPCOMING_DAYS} days ({upcoming.length})<ArrowRight size={17} /></Link>
          </div>
          <div className="grid">{today.map((j) => <InterviewCard key={j.id} job={j} />)}</div>
          {!today.length && <p className="muted">No interviews today. Check the upcoming list.</p>}
        </section>

        <section>
          <div className="sec-head"><h2>Browse by category</h2></div>
          <div className="pills wraps">
            {categories.map((c) => <Link className="pill" key={c} to={`/jobs?cat=${encodeURIComponent(c)}`}>{c}</Link>)}
          </div>
        </section>

        <section>
          <div className="sec-head"><h2>Latest jobs</h2><Link to="/jobs">All jobs<ArrowRight size={17} /></Link></div>
          <div className="grid">{latest.map((j) => <JobCard key={j.id} job={j} />)}</div>
        </section>
      </div>
    </>
  );
}
