import { BriefcaseBusiness, CalendarCheck2, CircleCheck, ShieldCheck, BookOpen } from 'lucide-react';
import BrandName from './BrandName';
import './auth.css';

const POINTS = [
  [BriefcaseBusiness, 'Live jobs from official company pages'],
  [CalendarCheck2, 'Today’s and next 7 days’ interviews in one place'],
  [BookOpen, 'Interview practice: questions, quizzes, mock'],
  [ShieldCheck, 'Your resume and details stay private'],
];

// Shared frame for Log in and Register: a benefits panel on wide screens, a friendly header on phones.
// `points` and `heading` replace the student benefits (used by the company sign-up page).
// `logo` shows the JobNexa24 logo in place of the icon (Log in page).
export default function AuthShell({ icon: Icon, logo, title, subtitle, children, heading, points = POINTS }) {
  return (
    <div className="auth2">
      <aside className="auth2-side">
        <p className="auth2-brand"><img src="/logo-white.png" alt="" width="29" height="36" /><BrandName /></p>
        <h2>{heading || 'Find your first job, and get ready for the interview'}</h2>
        <ul className="auth2-points">
          {points.map(([PIcon, text]) => <li key={text}><span><PIcon size={18} /></span>{text}</li>)}
        </ul>
        {/* A small example of the interview tracker, for decoration only */}
        {!heading && <div className="auth2-demo" aria-hidden="true">
          <div className="auth2-demo-date"><small>Dec</small><b>4</b><small>Fri</small></div>
          <div className="auth2-demo-main">
            <span className="auth2-demo-tag">In 2 days</span>
            <b>React Developer</b>
            <small>11:00 AM · Walk-in</small>
            <span className="auth2-demo-bar"><i /></span>
            <small className="auth2-demo-ok"><CircleCheck size={14} />6 of 8 ready</small>
          </div>
        </div>}
      </aside>

      <div className="auth2-main">
        <div className="auth2-panel">
          <div className="auth2-head">
            {logo
              ? <span className="auth2-icon auth2-logo"><img src="/logo.png" alt="JobNexa24" width="32" height="40" /></span>
              : <span className="auth2-icon"><Icon size={24} /></span>}
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
