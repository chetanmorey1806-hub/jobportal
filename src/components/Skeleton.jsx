// Grey shimmering card shapes while a list loads. The label is read out to screen readers.
export default function Skeleton({ label = 'Loading…', count = 3, kind = 'card' }) {
  if (kind === 'detail') {
    return (
      <div className="wrap narrow sk-wrap" role="status">
        <span className="sr">{label}</span>
        <div className="card sk-card sk-detail" aria-hidden="true">
          <div className="sk-row"><i className="sk sk-logo" /><div className="sk-lines"><i className="sk sk-l1" /><i className="sk sk-l2" /></div></div>
          <i className="sk sk-l3" /><i className="sk sk-l3" /><i className="sk sk-l4" />
          <i className="sk sk-btn" />
        </div>
      </div>
    );
  }
  return (
    <div className="sk-list" role="status">
      <span className="sr">{label}</span>
      {Array.from({ length: count }, (_, i) => (
        <div className="card sk-card" key={i} aria-hidden="true" style={{ '--sk-i': i }}>
          <div className="sk-row"><i className="sk sk-logo" /><div className="sk-lines"><i className="sk sk-l1" /><i className="sk sk-l2" /></div></div>
          <div className="sk-chips"><i className="sk sk-chip" /><i className="sk sk-chip" /><i className="sk sk-chip" /></div>
        </div>
      ))}
    </div>
  );
}
