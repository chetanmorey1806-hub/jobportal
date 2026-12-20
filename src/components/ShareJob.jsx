import WhatsAppIcon from './WhatsAppIcon';

// The message a student sends to a friend. On WhatsApp, *text* shows in bold.
export function shareText(job) {
  const last = job.lastDate && new Date(`${job.lastDate}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  return [
    `*${job.title}*`,
    job.company,
    '',
    job.place && `📍 ${job.place}`,
    job.salary && `💰 ${job.salary}`,
    job.entry && '🎓 Freshers can apply',
    last && `📅 Last date: ${last}`,
    '',
    'See the job and apply on JobNexa24:',
    `${window.location.origin}/jobs/${encodeURIComponent(job.id)}`,
  ].filter((x) => typeof x === 'string').join('\n');
}

// Opens WhatsApp with the message ready; the student picks whom to send it to.
export default function ShareJob({ job }) {
  return (
    <a className="btn ghost wa-share" href={`https://wa.me/?text=${encodeURIComponent(shareText(job))}`} target="_blank" rel="noopener noreferrer">
      <WhatsAppIcon size={20} />Share on WhatsApp
    </a>
  );
}
