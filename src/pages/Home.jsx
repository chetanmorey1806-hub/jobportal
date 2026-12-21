import { Link } from 'react-router-dom';
import { useState } from 'react';
import { UserRoundPlus, ArrowRight, BadgeIndianRupee, Calculator, Code, GraduationCap, HardHat, Headphones, HeartPulse, Megaphone, Palette, Truck, UsersRound, FolderOpen, BriefcaseBusiness, ChartColumn, Boxes, Settings2, CalendarCheck2, CalendarClock, Sparkles, LaptopMinimal, Landmark, FileText, Download , BookOpen,Flame,TrendingUp,CalendarDays} from 'lucide-react';
import MyInterviewCard from '../components/MyInterviewCard';
import DriveCard, { interviewDrives } from '../components/DriveCard';
import RealJobCard from '../components/RealJobCard';
import { useJobs } from '../context/JobsContext';
import { mixCompanies, uniqueValues } from '../lib/realSearch';
import CompanyLogo from '../components/CompanyLogo';
import SearchBar from '../components/SearchBar';
import { FREE_APPLICATIONS, SUBSCRIPTION_DAYS, SUBSCRIPTION_ENABLED, SUBSCRIPTION_PRICE, UPCOMING_DAYS } from '../config';
import { useAuth } from '../context/AuthContext';
import { countdown, isToday, isUpcoming, myInterviews, startsAt } from '../lib/interviews';
import { formatTime, friendlyDate, postedLabel } from '../lib/dates';
import ProfileProgress from '../components/ProfileProgress';
import RecentJobs from '../components/RecentJobs';
import StreakCard from '../components/StreakCard';
import WelcomeTour from '../components/WelcomeTour';
import HeroSlider from '../components/HeroSlider';
import HomeReviews from '../components/HomeReviews';
import AlertPrompt from '../components/AlertPrompt';
import CountUp from '../components/CountUp';
import { EXAMS } from '../data/govt';
import { Award, BadgeCheck, Rocket, Target } from 'lucide-react';
import { useLang } from '../i18n';
import { useInstall } from '../lib/useInstall';


const ICONS = {
  'IT & Software': Code, 'Customer Support': Headphones, 'Office & Admin': FolderOpen, Marketing: Megaphone,
  Engineering: HardHat, 'Accounts & Finance': Calculator, Sales: BadgeIndianRupee, HR: UsersRound,
  Healthcare: HeartPulse, Design: Palette, Logistics: Truck, Teaching: GraduationCap,
  'Data & Analytics': ChartColumn, Product: Boxes, Operations: Settings2,
};
const POPULAR = [['Fresher', 'exp=fresher'], ['Internship', 'type=Internship'], ['Work from home', 'mode=Remote'], ['Pune', 'l=Pune'], ['Mumbai', 'l=Mumbai'], ['Bengaluru', 'l=Bengaluru']];
const QUICK = [
  [
  ['/jobs?exp=fresher', GraduationCap, 'quick.freshers', 'blue'],
  ['/govt-jobs', Landmark, 'quick.govt', 'green'],
  ['/jobs?mode=Remote', LaptopMinimal, 'quick.remote', 'teal'],
  ],
  [
  ['/resume', FileText, 'Resume Builder', 'rose'],
  ['/interviews?tab=upcoming', CalendarCheck2, 'quick.interviews', 'gold'],
  ['/prepare', BookOpen, 'quick.prepare', 'plum'],
  ]
];

export default function Home() {
  const { user, premium, freeLeft } = useAuth();
  const { t } = useLang();
  const app = useInstall();
  const { jobs: live, posted, status, reload } = useJobs();
  const own = myInterviews(user);
  const ownToday = own.filter(isToday);
  const ownUpcoming = own.filter(isUpcoming);
  const next = own.find((i) => startsAt(i) > new Date());
  // The student's own interviews, earliest date and time first.
  // Company walk-in and online interview dates (jobs posted on JobNexa24) change every day on their own.
  const drives = interviewDrives(posted);
  const todayList = [...ownToday, ...drives.filter(isToday)];
  const upcomingList = [...ownUpcoming, ...drives.filter(isUpcoming)];
  const byTime = (list) => [...list].sort((x, y) => (x.date + (x.time || '')).localeCompare(y.date + (y.time || '')))
    .map((i) => (i.job ? <DriveCard key={`drive-${i.job.id}`} drive={i} /> : <MyInterviewCard key={i.id} item={i} />));
  const outside = live.filter((j) => !j.posted); // JobNexa24 jobs have their own section above
  const fresher = mixCompanies(outside.filter((j) => j.entry), 6);
  const latest = mixCompanies(outside, 9, 1);
  const [activeInterviewTab, setActiveInterviewTab] = useState('today');

  return (
    <>
      <div className="hero">
        <div className="hero-fx" aria-hidden="true"><i className="orb o1" /><i className="orb o2" /><i className="orb o3" /><span className="hero-grid" /></div>
        <div className="hero-in">
        <div className="hero-copy">
        {user && <p className="hello">{t('home.hi', { name: user.name.trim().split(/\s+/)[0] })}</p>}
        <h1>{t('home.find')} <em className="shine">{t('home.firstJob')}</em>{t('home.findEnd')}</h1>
        <p className="hero-sub">{live.length ? t('home.live', { n: live.length.toLocaleString('en-IN') }) : t('home.liveNone')}</p>
        <SearchBar />
        <div className="popular wide-only">
          {POPULAR.map(([t, q]) => <Link key={t} to={`/jobs?${q}`}>{t}</Link>)}
        </div>
        {!user && (
          <div className="hero-cta">
            <Link to="/register" className="btn gold-btn"><UserRoundPlus size={18} />{t('home.create')}</Link>
            <span>{t('home.createWhy')}</span>
          </div>
        )}
        <ul className="hero-stats" aria-label="JobNexa24 in numbers">
          <li><b><CountUp value={live.length} />+</b><span>Live jobs</span></li>
          <li><b><CountUp value={EXAMS.length} />+</b><span>Govt exams</span></li>
          <li><b><CountUp value={5} /> min</b><span>Resume</span></li>
        </ul>
        </div>
        <div className="hero-art" aria-hidden="true">
          <span className="float-badge b1"><Rocket size={20} /></span>
          <span className="float-badge b2"><BadgeCheck size={20} /></span>
          <span className="float-badge b3"><Award size={20} /></span>
          <span className="float-badge b4"><Target size={20} /></span>
          <div className="hero-tickets">
            <p className="tickets-head"><span className="pulse-dot" />Hiring now</p>
            {(fresher.length ? fresher : live).slice(0, 3).map((j) => (
              <div className="mini" key={j.id}>
                <CompanyLogo name={j.company} />
                <div><b>{j.title}</b><span>{j.company}. {postedLabel(j.postedDaysAgo)}</span></div>
              </div>
            ))}
            {!live.length && <div className="mini skeleton"><span /><div><b /><span /></div></div>}
          </div>
        </div>
        </div>
      </div>
      <div className="wrap">
        <div className="quick-groups">
  {QUICK.map((group, index) => (
    <nav className="quick" key={index} aria-label="Shortcuts">
      {group.map(([to, Icon, label, tone]) => (
        <Link key={to} to={to}>
          <span className={`qk ${tone}`}>
            <Icon size={24} strokeWidth={1.9} />
          </span>
          {label === 'Resume Builder' ? label : t(label)}
        </Link>
      ))}
    </nav>
  ))}
</div>
        <HeroSlider />
        {user && user.role !== 'employer' && <ProfileProgress user={user} compact />}
        {user?.role === 'student' && <StreakCard />}
        {user?.role !== 'employer' && <RecentJobs />}
        {user?.role !== 'employer' && <WelcomeTour />}
        {user?.role === 'student' && <AlertPrompt userId={user.id} />}
        {(app.can || app.ios) && (
          <div className="banner install-card">
            <p><b>{t('pwa.title')}</b><span>{app.can ? t('pwa.why') : t('pwa.ios')}</span></p>
            {app.can && <button type="button" className="btn ghost" onClick={app.install}><Download size={18} />{t('pwa.install')}</button>}

          </div>
        )}
        <div className="feature-row">
          <Link to="/govt-jobs" className="card next-int">
            <span className="ic green"><Landmark size={24} /></span>
            <span className="grow"><b>{t('home.govtTitle')}</b>{t('home.govtSub')}</span>
            <ArrowRight size={20} />
          </Link>
          <Link to="/resume" className="card next-int">
            <span className="ic rose"><FileText size={24} /></span>
            <span className="grow"> <b>Resume Builder</b><b>{t('home.resumeTitle')}</b>{t('home.resumeSub')}</span>
            <ArrowRight size={20} />
          </Link>
        </div>
        {next && (
          <Link to={`/interviews/${encodeURIComponent(next.id)}`} className="card next-int">
            <span className="ic"><CalendarClock size={24} /></span>
            <span className="grow"><b>{countdown(next)}: {next.title}</b>{next.company}. {friendlyDate(next.date)}, {formatTime(next.time)}</span>
            <ArrowRight size={20} />
          </Link>
        )}
        {SUBSCRIPTION_ENABLED && !premium && (
          <div className="banner">
            <p><b>{user ? t('home.freeLeft', { n: freeLeft, total: FREE_APPLICATIONS }) : t('home.freeFirst', { total: FREE_APPLICATIONS })}</b>
              <span>{t('home.after', { price: SUBSCRIPTION_PRICE, days: SUBSCRIPTION_DAYS })}</span></p>
            <Link className="btn ghost" to="/subscription">{t('home.seePlan')}</Link>
          </div>
        )}

       {/* <section>
          <div className="sec-head">
            <h2>{t('home.today')} <span className="count">{ownToday.length}</span></h2>
            <Link to="/interviews?tab=upcoming">{t('home.upcoming', { n: UPCOMING_DAYS })} ({ownUpcoming.length})<ArrowRight size={17} /></Link>
          </div>
          <div className="grid short">{ownToday.map((i) => <MyInterviewCard key={i.id} item={i} />)}</div>
          {!ownToday.length && <p className="muted">{t('home.noToday')}</p>}
        </section> */}

<section className="home-interviews">

  {/* Today / Upcoming Tabs */}
  <div className="interview-tabs">

    <button
      type="button"
      className={`interview-tab ${activeInterviewTab === 'today' ? 'active' : ''}`}
      onClick={() => setActiveInterviewTab('today')}
    >
      <span className="tab-label">Today</span>
      {todayList.length > 0 && <span className="tab-count">{todayList.length}</span>}
    </button>

    <button
      type="button"
      className={`interview-tab ${activeInterviewTab === 'upcoming' ? 'active' : ''}`}
      onClick={() => setActiveInterviewTab('upcoming')}
    >
      <span className="tab-label">Upcoming 7 days</span>
      {upcomingList.length > 0 && <span className="tab-count">{upcomingList.length}</span>}
    </button>

  </div>

  {/* Interview Content */}
  <div className="sec-head">
    <h2>
      {activeInterviewTab === 'today' ? 'Today' : 'Upcoming interviews'}
    </h2>
    <Link to={activeInterviewTab === 'today' ? '/interviews' : '/interviews?tab=upcoming'}>
      {t('home.seeAll')}<ArrowRight size={17} />
    </Link>
  </div>

  <div className="grid short">
    {activeInterviewTab === 'today' ? byTime(todayList) : byTime(upcomingList)}
  </div>

  {/* Empty Message */}
  {!(activeInterviewTab === 'today' ? todayList : upcomingList).length && (
    <div className="card int-empty">
      <span className="int-empty-ic"><CalendarDays size={22} /></span>
      <div>
        <b>{activeInterviewTab === 'today' ? 'No interviews today' : 'No interviews in the next 7 days'}</b>
        <p>New walk-in and online interviews from companies show here every day.{activeInterviewTab === 'today' && upcomingList.length ? ' See the upcoming ones.' : ''}</p>
      </div>
      {activeInterviewTab === 'today' && upcomingList.length
        ? <button type="button" className="btn ghost small" onClick={() => setActiveInterviewTab('upcoming')}>Upcoming<ArrowRight size={16} /></button>
        : <Link className="btn ghost small" to="/jobs">Find jobs<ArrowRight size={16} /></Link>}
    </div>
  )}

</section>

        {status === 'loading' && !live.length && <p className="empty" role="status">{t('home.loading')}</p>}
        {status === 'error' && !live.length && <div className="empty"><h2>{t('home.loadFail')}</h2><button type="button" className="btn" onClick={reload}>{t('home.retry')}</button></div>}
        {posted.length > 0 && (
          <section>
            <div className="sec-head"><h2>New on JobNexa24</h2><Link to="/jobs">{t('home.seeAll')}<ArrowRight size={17} /></Link></div>
            <div className="grid short">{posted.slice(0, 6).map((j) => <RealJobCard key={j.id} job={j} />)}</div>
          </section>
        )}
        {[[t('home.fresherJobs'), fresher, '/jobs?exp=fresher'], [t('home.latest'), latest, '/jobs']].map(([title, list, to]) => list.length > 0 && (
          <section key={to}>
            <div className="sec-head"><h2>{title}</h2><Link to={to}>{t('home.seeAll')}<ArrowRight size={17} /></Link></div>
            <div className="grid short">{list.map((j) => <RealJobCard key={j.id} job={j} />)}</div>
          </section>
        ))}

        {live.length > 0 && <section>
          <div className="sec-head"><h2>{t('home.byCategory')}</h2></div>
          <div className="cats">
            {uniqueValues(live, 'category').map((c) => {
              const Icon = ICONS[c] || BriefcaseBusiness;
              const n = live.filter((j) => j.category === c).length;
              return (
                <Link className="cat" key={c} to={`/jobs?cat=${encodeURIComponent(c)}`}>
                  <Icon size={22} /><b>{c}</b><span>{t(n === 1 ? 'home.job' : 'home.jobs', { n })}</span>
                </Link>
              );
            })}
          </div>
        </section>}

        {user?.role !== 'employer' && <HomeReviews />}
      </div>
    </>
  );
}
