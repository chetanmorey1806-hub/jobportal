import { useEffect, useState } from 'react';
import { BriefcaseBusiness, ClipboardCheck, GraduationCap, UserRoundPlus } from 'lucide-react';
import StatCard from '../../components/StatCard';
import { useAuth } from '../../context/AuthContext';
import { adminInsights } from '../../lib/api';

const RANGES = [7, 30, 90];
const dayLabel = (d, opts = { day: 'numeric', month: 'short' }) => new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', opts);
const nice = (max) => { if (max <= 5) return 5; const p = 10 ** Math.floor(Math.log10(max)); return Math.ceil(max / p) * p; };

// One measure per chart (never two y-scales). Each bar shows its day and value on hover or focus.
function DailyBars({ title, rows, field, unit }) {
  const top = nice(Math.max(0, ...rows.map((r) => r[field])));
  const total = rows.reduce((s, r) => s + r[field], 0);
  return (
    <figure className="card in-chart">
      <figcaption><b>{title}</b><span>{total.toLocaleString('en-IN')} in {rows.length} days</span></figcaption>
      <div className="in-plot">
        <div className="in-yaxis" aria-hidden="true"><span>{top}</span><span>{top / 2}</span><span>0</span></div>
        <div className="in-bars" role="list" aria-label={title}>
          {rows.map((r) => (
            <div key={r.day} className="in-col" role="listitem" tabIndex={0} aria-label={`${dayLabel(r.day)}: ${r[field]} ${unit}`}>
              <i style={{ height: `${(r[field] / top) * 100}%` }} className={r[field] ? '' : 'zero'} />
              <span className="in-tip" aria-hidden="true"><b>{r[field]}</b> {unit}<br />{dayLabel(r.day, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="in-xaxis" aria-hidden="true"><span>{dayLabel(rows[0].day)}</span><span>{dayLabel(rows.at(-1).day)}</span></div>
    </figure>
  );
}

function RankBars({ title, rows, label, empty }) {
  const top = Math.max(1, ...rows.map((r) => r.n));
  return (
    <figure className="card in-chart">
      <figcaption><b>{title}</b></figcaption>
      {rows.length === 0 ? <p className="muted">{empty}</p> : (
        <ul className="in-rank">
          {rows.map((r, i) => (
            <li key={i} title={`${label(r)}: ${r.n}`}>
              <span className="in-rank-label">{label(r)}</span>
              <span className="in-rank-track"><i style={{ width: `${(r.n / top) * 100}%` }} /></span>
              <b>{r.n.toLocaleString('en-IN')}</b>
            </li>
          ))}
        </ul>
      )}
    </figure>
  );
}

// Admin → Insights.
export default function AdminInsights() {
  const { notify } = useAuth();
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    setData(null);
    adminInsights(days).then((d) => alive && setData(d)).catch((e) => { if (alive) { setFailed(true); notify(/admin_insights/.test(e.message) ? 'Run supabase/admin-insights.sql first.' : e.message); } });
    return () => { alive = false; };
  }, [days, notify]);

  if (failed) return <p className="muted">Insights are not set up yet. Run supabase/admin-insights.sql in Supabase.</p>;
  return (
    <>
      <div className="tabs" role="group" aria-label="Period">
        {RANGES.map((n) => <button key={n} type="button" aria-pressed={days === n} onClick={() => setDays(n)}>Last {n} days</button>)}
      </div>
      {!data ? <p className="empty" role="status">Loading insights…</p> : (
        <>
          <div className="emp-stats in-kpis">
            <StatCard icon={UserRoundPlus} value={data.totals.new_students} label={`New students (${days} days)`} tone="blue" />
            <StatCard icon={ClipboardCheck} value={data.totals.new_applications} label={`Applications (${days} days)`} tone="rose" />
            <StatCard icon={GraduationCap} value={data.totals.students} label="All students" tone="violet" />
            <StatCard icon={BriefcaseBusiness} value={data.totals.live_jobs} label="Live jobs" tone="green" />
          </div>
          <div className="in-grid">
            <DailyBars title="New students per day" rows={data.daily} field="students" unit="students" />
            <DailyBars title="Applications per day" rows={data.daily} field="applications" unit="applications" />
            <RankBars title={`Most applied jobs (${days} days)`} rows={data.top_jobs} label={(r) => `${r.title} · ${r.company}`} empty="No applications in this period." />
            <RankBars title="Where students are from" rows={data.cities} label={(r) => r.city} empty="Students have not added their city yet." />
          </div>
          <details className="card pad in-table">
            <summary>Show the daily numbers as a table</summary>
            <table>
              <thead><tr><th scope="col">Day</th><th scope="col">New students</th><th scope="col">Applications</th></tr></thead>
              <tbody>{[...data.daily].reverse().map((r) => <tr key={r.day}><td>{dayLabel(r.day, { weekday: 'short', day: 'numeric', month: 'short' })}</td><td>{r.students}</td><td>{r.applications}</td></tr>)}</tbody>
            </table>
          </details>
        </>
      )}
    </>
  );
}
