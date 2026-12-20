// POST /api/notify { jobId } — when a student applies to a JobNexa24 job, emails the company that posted it,
// the admin (jobnexa24@gmail.com by default) and the student (a copy of what they applied to and when).
// Called by the student's browser right after apply_posted() succeeds (src/lib/api.js).
// Setup: see api/_mail.js. Without it this does nothing, and applying still works.
import { adminEmail, bodyOf, esc, istTime, layout, mailReady, sendMail, siteUrl, supa, tokenOf } from './_mail.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const db = supa();
  if (!db || !mailReady()) return res.status(204).end();

  const jobId = String(bodyOf(req).jobId || '');
  if (!UUID.test(jobId)) return res.status(400).json({ error: 'Bad request' });

  try {
    // 1. Who is asking: the token must belong to a logged-in student.
    const student = await db.userFromToken(tokenOf(req));
    if (!student) return res.status(401).json({ error: 'Please log in again.' });
    const appUrl = `${db.url}/rest/v1/job_applications?job_id=eq.${jobId}&student_id=eq.${student.id}`;

    // 2. Mark the application as emailed. Only one email per application, even if called twice.
    const claim = await fetch(`${appUrl}&notified=eq.false`, {
      method: 'PATCH',
      headers: { ...db.headers, 'Content-Type': 'application/json', Prefer: 'return=representation' },
      body: JSON.stringify({ notified: true }),
    });
    const claimed = claim.ok ? await claim.json() : [];
    if (!claimed.length) return res.status(204).end();
    const { note, applied_at: appliedAt } = claimed[0];

    // 3. Job, company, company email and the student's details.
    const [job] = await db.get(`/rest/v1/posted_jobs?id=eq.${jobId}&select=title,city,type,mode,company,employer_id`);
    if (!job) return res.status(204).end();
    const [[company], owner, [p]] = await Promise.all([
      db.get(`/rest/v1/employers?id=eq.${job.employer_id}&select=company,contact_name,phone`).catch(() => []),
      db.get(`/auth/v1/admin/users/${job.employer_id}`).catch(() => null),
      db.get(`/rest/v1/profiles?id=eq.${student.id}&select=name,mobile,reg_no,qualification,college,passout_year,city,skills,resume_path`),
    ]);

    const site = siteUrl(req);
    const who = `${p.name}${p.reg_no ? ` (${p.reg_no})` : ''}`;
    const studentRows = [
      ['Name', p.name], ['Registration no.', p.reg_no], ['Mobile', p.mobile], ['Email', student.email],
      ['Qualification', [p.qualification, p.college, p.passout_year].filter(Boolean).join(', ')],
      ['City', p.city], ['Skills', p.skills],
    ];
    const toAdmin = adminEmail().toLowerCase();
    const mails = [];

    // Company email (skipped when the admin posted the job: the admin email below covers it).
    if (owner?.email && owner.email.toLowerCase() !== toAdmin) {
      mails.push(sendMail({
        to: owner.email,
        replyTo: student.email,
        subject: `New application: ${job.title} – ${who}`,
        html: layout({
          heading: 'New application on JobNexa24',
          intro: `Hello ${esc(company?.contact_name || '')}, a student applied to <b>${esc(job.title)}</b> (${esc(job.city)}).`,
          rows: [...studentRows, ['Resume', p.resume_path ? 'Added (open it from your dashboard)' : 'Not added'], ['Message', note]],
          button: { href: `${site}/employer/jobs/${jobId}`, text: 'See all applicants' },
          footer: `You get this email because ${company?.company || 'your company'} posted this job on JobNexa24.`,
        }),
      }));
    }

    // Admin email: every application on the site.
    mails.push(sendMail({
      to: adminEmail(),
      replyTo: student.email,
      subject: `Student applied: ${who} → ${job.title}, ${job.company}`,
      html: layout({
        heading: 'A student applied for a job',
        intro: `<b>${esc(p.name)}</b> applied to <b>${esc(job.title)}</b> at <b>${esc(job.company)}</b> on ${istTime(appliedAt || Date.now())} (India time).`,
        rows: [
          ['Job', [job.title, job.city, job.type, job.mode].filter(Boolean).join(' · ')],
          ['Company', [job.company, company?.contact_name, company?.phone].filter(Boolean).join(' · ')],
          ...studentRows,
          ['Resume', p.resume_path ? 'Added' : 'Not added'], ['Message', note],
        ],
        button: { href: `${site}/admin`, text: 'Open admin panel' },
        footer: 'Automatic alert from JobNexa24. Reply to this email to write to the student.',
      }),
    }));

    // Student email: which company and job they applied to, and when.
    if (student.email) {
      mails.push(sendMail({
        to: student.email,
        replyTo: adminEmail(),
        subject: `Application sent: ${job.title} at ${job.company}`,
        html: layout({
          heading: 'Your application has been sent',
          intro: `Hello ${esc(String(p.name || '').trim().split(/\s+/)[0])}, you applied to <b>${esc(job.title)}</b> at <b>${esc(job.company)}</b> on ${istTime(appliedAt || Date.now())} (India time). The company has received your details${p.resume_path ? ' and resume' : ''}.`,
          rows: [
            ['Company', job.company], ['Job', job.title], ['Location', [job.city, job.mode].filter(Boolean).join(' · ')],
            ['Job type', job.type], ['Applied on', `${istTime(appliedAt || Date.now())} (India time)`],
            ['Registration no.', p.reg_no], ['Resume', p.resume_path ? 'Sent with your application' : 'Not added. Add it in your profile.'],
            ['Your message', note],
          ],
          button: { href: `${site}/applied-jobs`, text: 'Track your application' },
          footer: 'The company will contact you if you are shortlisted. You can see the status any time under Applied jobs. All the best!',
        }),
      }));
    }

    const results = await Promise.allSettled(mails);
    const failed = results.filter((r) => r.status === 'rejected');
    failed.forEach((r) => console.error('[notify]', r.reason?.message));
    if (failed.length === results.length) {
      // Nothing went out: let a later call try again.
      await fetch(appUrl, { method: 'PATCH', headers: { ...db.headers, 'Content-Type': 'application/json' }, body: JSON.stringify({ notified: false }) });
      return res.status(502).json({ error: 'Email not sent' });
    }
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('[notify]', e.message);
    return res.status(500).json({ error: 'Email not sent' });
  }
}
