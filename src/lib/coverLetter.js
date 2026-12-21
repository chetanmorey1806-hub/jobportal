// A cover letter for one job, written from the student's resume draft (pages/ResumeBuilder.jsx keeps it in
// localStorage) or, when there is no draft, from the profile. The student edits it before using it.
import { jobSkills } from './skills';

const list = (s = '') => s.split(',').map((x) => x.trim()).filter(Boolean);
const firstSentence = (s = '') => (s.trim().split(/(?<=[.!?])\s+/)[0] || '').replace(/[.!?]$/, '');
const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1);

export function resumeDraft(user) {
  try {
    const saved = JSON.parse(localStorage.getItem(`jk-resume-${user?.id || 'guest'}`));
    if (saved?.education) return saved;
  } catch { /* no draft */ }
  return null;
}

export function coverLetter(job, user, text = '') {
  const cv = resumeDraft(user) || {};
  const name = cv.name || user?.name || 'Your Name';
  const phone = cv.phone || user?.mobile || '';
  const email = cv.email || user?.email || '';
  const edu = cv.education?.find((e) => e.degree || e.college) || { degree: user?.qualification, college: user?.college, year: user?.passoutYear };
  const project = cv.projects?.find((p) => p.title?.trim());
  const work = cv.experience?.find((x) => x.role?.trim());

  // Skills the job asks for go first, so the letter answers the job description.
  const mine = list(cv.skills || user?.skills);
  const wanted = jobSkills(job, text).map((s) => s.name.toLowerCase());
  const sorted = [...mine].sort((a, b) => Number(wanted.some((w) => b.toLowerCase().includes(w) || w.includes(b.toLowerCase())))
    - Number(wanted.some((w) => a.toLowerCase().includes(w) || w.includes(a.toLowerCase()))));

  const where = job.city || (job.place && !/remote/i.test(job.place) ? job.place.split(',')[0] : '');
  const year = Number(edu?.year);
  const studied = edu?.degree
    ? `I have ${year && year > new Date().getFullYear() ? 'been studying' : 'completed my'} ${edu.degree}${edu.college ? ` at ${edu.college}` : ''}${year ? ` (${year})` : ''}`
    : '';

  const paras = [
    `I am writing to apply for the ${job.title} position at ${job.company}${where ? ` in ${where}` : ''}. ${studied ? `${studied}, and I` : 'I'} am keen to start my career with a team like yours.`,
    sorted.length ? `My main skills are ${sorted.slice(0, 5).join(', ')}. I have practised them in my coursework${project ? ' and projects' : ''}, and I am comfortable learning new tools quickly.` : '',
    project ? `In my project "${project.title.trim()}"${project.detail?.trim() ? `, ${lower(firstSentence(project.detail))}` : ''}. It taught me to plan my work, solve problems and finish on time.` : '',
    work ? `I also worked as ${work.role.trim()}${work.company?.trim() ? ` at ${work.company.trim()}` : ''}${work.period?.trim() ? ` (${work.period.trim()})` : ''}${work.detail?.trim() ? `, where I ${lower(firstSentence(work.detail)).replace(/^i /, '')}` : ''}.` : '',
    `I am punctual, work well in a team and take responsibility for my work. I would be glad to attend an interview at a time that suits you and to show how I can contribute to ${job.company}.`,
  ].filter(Boolean);

  return [
    'Dear Hiring Manager,',
    '',
    ...paras.flatMap((p) => [p, '']),
    'Thank you for your time and consideration.',
    '',
    'Yours sincerely,',
    name,
    [phone, email].filter(Boolean).join(' | '),
  ].join('\n').trim();
}

// Downloads the letter as a real-text A4 PDF.
export async function coverLetterPdf(letter, name, job) {
  const { jsPDF } = await import('jspdf');
  const clean = (s) => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/₹/g, 'Rs. ')
    .replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, '');
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 60;
  let y = M;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(90, 90, 90);
  doc.text(new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }), W - M, y, { align: 'right' });
  y += 30;
  doc.setTextColor(17, 17, 17);
  doc.setFontSize(11.5);
  for (const line of clean(letter).split('\n')) {
    const rows = line.trim() ? doc.splitTextToSize(line, W - M * 2) : [''];
    for (const row of rows) {
      if (y > H - M) { doc.addPage(); y = M; }
      doc.text(row, M, y);
      y += line.trim() ? 17 : 10;
    }
  }
  const safe = (s) => s.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '').slice(0, 40);
  doc.save(`${safe(name) || 'Cover'}_Cover_Letter_${safe(job.company) || 'Job'}.pdf`);
}
