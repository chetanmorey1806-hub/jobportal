import { Link } from 'react-router-dom';
import { ArrowRight, BadgeIndianRupee, Calculator, Code, GraduationCap, HardHat, Headphones, HeartPulse, Megaphone, Palette, Truck, UsersRound, FolderOpen, BriefcaseBusiness, ChartColumn, Boxes, Settings2, CalendarCheck2, CalendarClock, Sparkles, LaptopMinimal } from 'lucide-react';
import MyInterviewCard from '../components/MyInterviewCard';
import RealJobCard from '../components/RealJobCard';
import { useJobs } from '../context/JobsContext';
import { mixCompanies, uniqueValues } from '../lib/realSearch';
import InterviewCard from '../components/InterviewCard';
import CompanyLogo from '../components/CompanyLogo';
import SearchBar from '../components/SearchBar';
import { FREE_APPLICATIONS, SUBSCRIPTION_DAYS, SUBSCRIPTION_PRICE, UPCOMING_DAYS } from '../config';
import { useAuth } from '../context/AuthContext';
import { jobs } from '../data/jobs';
import { countdown, isToday, isUpcoming, myInterviews, startsAt } from '../lib/interviews';
import { daysFromToday, formatTime, friendlyDate, postedLabel } from '../lib/dates';

const ICONS = {
  'IT & Software': Code, 'Customer Support': Headphones, 'Office & Admin': FolderOpen, Marketing: Megaphone,
  Engineering: HardHat, 'Accounts & Finance': Calculator, Sales: BadgeIndianRupee, HR: UsersRound,
  Healthcare: HeartPulse, Design: Palette, Logistics: Truck, Teaching: GraduationCap,
  'Data & Analytics': ChartColumn, Product: Boxes, Operations: Settings2,
};
const POPULAR = [['Fresher', 'exp=fresher'], ['Internship', 'type=Internship'], ['Work from home', 'mode=Remote'], ['Pune', 'l=Pune'], ['Mumbai', 'l=Mumbai'], ['Bengaluru', 'l=Bengaluru']];

const QUICK = [
  ['/jobs?exp=fresher', GraduationCap, 'Freshers', 'blue'],
  ['/jobs?mode=Remote', LaptopMinimal, 'Remote', 'teal'],
  ['/interviews?tab=upcoming', CalendarCheck2, 'Interviews', 'gold'],
  ['/prepare', Sparkles, 'Prepare', 'plum'],
];

export default function Home() {
  const { user, premium, freeLeft } = useAuth();
  const today = jobs.filter((j) => daysFromToday(j.interview.date) === 0);
  const upcoming = jobs.filter((j) => { const n = daysFromToday(j.interview.date); return n > 0 && n <= UPCOMING_DAYS; });
  const { jobs: live, status, reload } = useJobs();
  const own = myInterviews(user);
  const ownToday = own.filter(isToday);
  const ownUpcoming = own.filter(isUpcoming);
  const next = own.find((i) => startsAt(i) > new Date());
  const fresher = mixCompanies(live.filter((j) => j.entry), 6);
  const latest = mixCompanies(live, 9, 1);

  return (
    <>
      <div className="hero">
        <div className="hero-in">
        <div className="hero-copy">
        {user && <p className="hello">Hi {user.name.trim().split(/\s+/)[0]}</p>}
        <h1>Find your <em>first job</em></h1>
        <p className="hero-sub">{live.length ? `${live.length.toLocaleString('en-IN')} live jobs in India from official listings` : 'Live jobs in India from official listings'}</p>
        <SearchBar />
        <div className="popular wide-only">
          {POPULAR.map(([t, q]) => <Link key={t} to={`/jobs?${q}`}>{t}</Link>)}
        </div>
        {!user && <p className="hero-note"><Link to="/register">Create your account</Link> to save jobs and track interviews</p>}
        </div>
        <div className="hero-tickets" aria-hidden="true">
          {fresher.slice(0, 3).map((j) => (
            <div className="mini" key={j.id}>
              <CompanyLogo name={j.company} />
              <div><b>{j.title}</b><span>{j.company}. {postedLabel(j.postedDaysAgo)}</span></div>
            </div>
          ))}
        </div>
        </div>
      </div>
      <div className="wrap">
        <nav className="quick" aria-label="Shortcuts">
          {QUICK.map(([to, Icon, label, tone]) => <Link key={to} to={to}><span className={`qk ${tone}`}><Icon size={24} strokeWidth={1.9} /></span>{label}</Link>)}
        </nav>
        {next && (
          <Link to={`/interviews/${encodeURIComponent(next.id)}`} className="card next-int">
            <span className="ic"><CalendarClock size={24} /></span>
            <span className="grow"><b>{countdown(next)}: {next.title}</b>{next.company}. {friendlyDate(next.date)}, {formatTime(next.time)}</span>
            <ArrowRight size={20} />
          </Link>
        )}
        {!premium && (
          <div className="banner">
            <p><b>{user ? `${freeLeft} of ${FREE_APPLICATIONS} free direct applications left` : `First ${FREE_APPLICATIONS} direct applications are free`}</b>
              <span>After that, ₹{SUBSCRIPTION_PRICE} for {SUBSCRIPTION_DAYS} days. This portal never charges for live jobs</span></p>
            <Link className="btn ghost" to="/subscription">See plan</Link>
          </div>
        )}

        <section>
          <div className="sec-head">
            <h2>Today’s interviews <span className="count">{today.length + ownToday.length}</span></h2>
            <Link to="/interviews?tab=upcoming">Upcoming {UPCOMING_DAYS} days ({upcoming.length + ownUpcoming.length})<ArrowRight size={17} /></Link>
          </div>
          <div className="grid short">{ownToday.map((i) => <MyInterviewCard key={i.id} item={i} />)}{today.map((j) => <InterviewCard key={j.id} job={j} />)}</div>
          {!today.length && !ownToday.length && <p className="muted">No interviews today. Check the upcoming list.</p>}
        </section>

        {status === 'loading' && !live.length && <p className="empty" role="status">Loading live jobs. The first load can take about 20 seconds.</p>}
        {status === 'error' && !live.length && <div className="empty"><h2>Live jobs could not load</h2><button type="button" className="btn" onClick={reload}>Try again</button></div>}
        {[['Fresher and internship jobs', fresher, '/jobs?exp=fresher'], ['Latest live jobs', latest, '/jobs']].map(([title, list, to]) => list.length > 0 && (
          <section key={to}>
            <div className="sec-head"><h2>{title}</h2><Link to={to}>See all<ArrowRight size={17} /></Link></div>
            <div className="grid short">{list.map((j) => <RealJobCard key={j.id} job={j} />)}</div>
          </section>
        ))}

        {live.length > 0 && <section>
          <div className="sec-head"><h2>Browse by category</h2></div>
          <div className="cats">
            {uniqueValues(live, 'category').map((c) => {
              const Icon = ICONS[c] || BriefcaseBusiness;
              const n = live.filter((j) => j.category === c).length;
              return (
                <Link className="cat" key={c} to={`/jobs?cat=${encodeURIComponent(c)}`}>
                  <Icon size={22} /><b>{c}</b><span>{n} {n === 1 ? 'job' : 'jobs'}</span>
                </Link>
              );
            })}
          </div>
        </section>}

      </div>
    </>
  );
}
