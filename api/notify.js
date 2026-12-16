// POST /api/notify { jobId } — emails the company when a student applies to its JobNexa24 job.
// Called by the student's browser right after apply_posted() succeeds (src/lib/api.js).
//
// Needs these Vercel environment variables (Settings → Environment Variables). Server only, never VITE_:
//   SUPABASE_SERVICE_ROLE_KEY  Supabase → Project Settings → API keys → service_role (secret)
//   RESEND_API_KEY             https://resend.com → API Keys
//   MAIL_FROM                  optional, for example: JobNexa24 <jobs@jobnexa24.com> (domain verified in Resend)
// Without them it does nothing, and applying still works.

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const resend = process.env.RESEND_API_KEY;
  if (!url || !key || !resend) return res.status(204).end();

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const jobId = String(body.jobId || '');
  const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!UUID.test(jobId) || !token) return res.status(400).json({ error: 'Bad request' });

  const admin = { apikey: key, Authorization: `Bearer ${key}` };
  const get = async (path) => {
    const r = await fetch(`${url}${path}`, { headers: admin });
    if (!r.ok) throw new Error(`${path.split('?')[0]} ${r.status}`);
    return r.json();
  };

  try {
    // 1. Who is asking: the token must belong to a logged-in student.
    const who = await fetch(`${url}/auth/v1/user`, { headers: { apikey: key, Authorization: `Bearer ${token}` } });
    if (!who.ok) return res.status(401).json({ error: 'Please log in again.' });
    const student = await who.json();

    // 2. Mark the application as emailed. Only one email per application, even if called twice.
    const claim = await fetch(
      `${url}/rest/v1/job_applications?job_id=eq.${jobId}&student_id=eq.${student.id}&notified=eq.false`,
      { method: 'PATCH', headers: { ...admin, 'Content-Type': 'application/json', Prefer: 'return=representation' }, body: JSON.stringify({ notified: true }) },
    );
    const claimed = claim.ok ? await claim.json() : [];
    if (!claimed.length) return res.status(204).end();
    const note = claimed[0].note;

    // 3. Job, company, company email and the student's details.
    const [job] = await get(`/rest/v1/posted_jobs?id=eq.${jobId}&select=title,city,employer_id`);
    if (!job) return res.status(204).end();
    const [[company], owner, [p]] = await Promise.all([
      get(`/rest/v1/employers?id=eq.${job.employer_id}&select=company,contact_name`),
      get(`/auth/v1/admin/users/${job.employer_id}`),
      get(`/rest/v1/profiles?id=eq.${student.id}&select=name,mobile,reg_no,qualification,college,passout_year,city,skills,resume_path`),
    ]);
    if (!owner?.email) return res.status(204).end();

    const site = `https://${req.headers['x-forwarded-host'] || req.headers.host || 'jobnexa24.com'}`;
    const rows = [
      ['Name', p.name], ['Registration no.', p.reg_no], ['Mobile', p.mobile], ['Email', student.email],
      ['Qualification', [p.qualification, p.college, p.passout_year].filter(Boolean).join(', ')],
      ['City', p.city], ['Skills', p.skills], ['Resume', p.resume_path ? 'Added (open it from your dashboard)' : 'Not added'],
      ['Message', note],
    ].filter(([, v]) => v);
    const html = `
      <div style="font-family:Arial,sans-serif;max-width:560px;color:#151b33">
        <h2 style="color:#021f6b;margin:0 0 6px">New application on JobNexa24</h2>
        <p style="margin:0 0 14px">Hello ${esc(company?.contact_name || '')}, a student applied to <b>${esc(job.title)}</b> (${esc(job.city)}).</p>
        <table style="border-collapse:collapse;width:100%">
          ${rows.map(([k, v]) => `<tr><td style="padding:6px 10px;border:1px solid #dfe3ef;background:#f0f2f9;width:150px"><b>${esc(k)}</b></td><td style="padding:6px 10px;border:1px solid #dfe3ef">${esc(v)}</td></tr>`).join('')}
        </table>
        <p style="margin:18px 0"><a href="${site}/employer/jobs/${jobId}" style="background:#1d4fd7;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none;font-weight:bold">See all applicants</a></p>
        <p style="color:#565d78;font-size:12px">You get this email because ${esc(company?.company || 'your company')} posted this job on JobNexa24.</p>
      </div>`;

    const sent = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${resend}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.MAIL_FROM || 'JobNexa24 <onboarding@resend.dev>',
        to: [owner.email],
        reply_to: student.email,
        subject: `New application: ${job.title} – ${p.name}${p.reg_no ? ` (${p.reg_no})` : ''}`,
        html,
      }),
    });
    if (!sent.ok) {
      console.error('[notify] resend', sent.status, await sent.text());
      // Let a later call try again.
      await fetch(`${url}/rest/v1/job_applications?job_id=eq.${jobId}&student_id=eq.${student.id}`,
        { method: 'PATCH', headers: { ...admin, 'Content-Type': 'application/json' }, body: JSON.stringify({ notified: false }) });
      return res.status(502).json({ error: 'Email not sent' });
    }
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('[notify]', e.message);
    return res.status(500).json({ error: 'Email not sent' });
  }
}
