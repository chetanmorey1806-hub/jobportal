import { useState } from 'react';
import { ImageDown } from 'lucide-react';
import WhatsAppIcon from './WhatsAppIcon';
import { APP_NAME } from '../config';
import { useAuth } from '../context/AuthContext';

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

// A picture of the job for WhatsApp Status or Instagram. Phones open the share sheet; computers download it.
function ShareImage({ job }) {
  const { notify } = useAuth();
  const [busy, setBusy] = useState(false);
  const make = async () => {
    setBusy(true);
    try {
      const { jobImage } = await import('../lib/shareImage');
      const file = await jobImage(job, APP_NAME);
      const url = `${window.location.origin}/jobs/${encodeURIComponent(job.id)}`;
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: `${job.title} at ${job.company}. Apply: ${url}` }).catch(() => {});
      } else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(file);
        a.download = file.name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        notify('Image downloaded. Post it on WhatsApp Status or Instagram.');
      }
    } catch {
      notify('Could not make the image. Please try again.');
    }
    setBusy(false);
  };
  return (
    <button type="button" className="btn ghost img-share" onClick={make} disabled={busy}>
      <ImageDown size={19} />{busy ? 'Making image…' : 'Share as image'}
    </button>
  );
}

// Opens WhatsApp with the message ready; the student picks whom to send it to.
export default function ShareJob({ job }) {
  return (
    <div className="share-row">
      <a className="btn ghost wa-share" href={`https://wa.me/?text=${encodeURIComponent(shareText(job))}`} target="_blank" rel="noopener noreferrer">
        <WhatsAppIcon size={20} />Share on WhatsApp
      </a>
      <ShareImage job={job} />
    </div>
  );
}
