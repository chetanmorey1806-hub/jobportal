import CountUp from './CountUp';

// Dashboard number tile: coloured icon, counting number and a label.
// tone: blue | gold | green | violet | rose | teal
export default function StatCard({ icon: Icon, value, label, tone = 'blue' }) {
  return (
    <div className={`card stat-card tone-${tone}`}>
      <span className="stat-ic" aria-hidden="true"><Icon size={22} strokeWidth={2} /></span>
      <b><CountUp value={value} /></b>
      <span>{label}</span>
    </div>
  );
}
