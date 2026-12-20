// POST /api/student-alert { kind: 'register' | 'login' } — emails the admin when a student registers or logs in.
// Called by the student's browser right after the login_events row is saved (src/lib/api.js → logEvent).
// Setup: see api/_mail.js. Without it this does nothing, and login still works.
import { adminEmail, bodyOf, esc, istTime, layout, mailReady, sendMail, siteUrl, supa, tokenOf } from './_mail.js';

const GAP_MIN = 10; // at most one email per student per kind every 10 minutes

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const db = supa();
  if (!db || !mailReady()) return res.status(204).end();

  const kind = String(bodyOf(req).kind || '');
  if (!['register', 'login'].includes(kind)) return res.status(400).json({ error: 'Bad request' });

  try {
    const user = await db.userFromToken(tokenOf(req));
    if (!user) return res.status(401).json({ error: 'Please log in again.' });
    const id = encodeURIComponent(user.id);

    const [[profile], companies, admins, events] = await Promise.all([
      db.get(`/rest/v1/profiles?id=eq.${id}&select=name,mobile,reg_no,qualification,college,passout_year,city`),
      db.get(`/rest/v1/employers?id=eq.${id}&select=id`).catch(() => []),
      db.get(`/rest/v1/admins?user_id=eq.${id}&select=user_id`).catch(() => []),
      db.get(`/rest/v1/login_events?user_id=eq.${id}&kind=eq.${kind}&select=created_at,device,model,browser,app&order=created_at.desc&limit=2`).catch(() => null),
    ]);
    // Students only: no emails for company or admin logins.
    if (!profile || companies.length || admins.length) return res.status(204).end();
    // Skip repeats: a second login within a few minutes is not worth another email.
    if (events?.[1] && Date.now() - new Date(events[1].created_at) < GAP_MIN * 60_000) return res.status(204).end();

    const ev = events?.[0] || {};
    const device = [ev.device, ev.model].filter(Boolean).join(' · ');
    const isNew = kind === 'register';
    const name = profile.name || user.email;
    await sendMail({
      to: adminEmail(),
      replyTo: user.email,
      subject: `${isNew ? 'New student registered' : 'Student logged in'}: ${name}${profile.reg_no ? ` (${profile.reg_no})` : ''}`,
      html: layout({
        heading: isNew ? 'New student registered on JobNexa24' : 'Student logged in to JobNexa24',
        intro: `<b>${esc(name)}</b> ${isNew ? 'created an account' : 'logged in'} on ${istTime()} (India time).`,
        rows: [
          ['Name', profile.name], ['Registration no.', profile.reg_no], ['Mobile', profile.mobile], ['Email', user.email],
          ['Qualification', [profile.qualification, profile.college, profile.passout_year].filter(Boolean).join(', ')],
          ['City', profile.city], ['Device', device], ['Browser', [ev.browser, ev.app].filter(Boolean).join(' · ')],
          ['Registered on', istTime(user.created_at)],
        ],
        button: { href: `${siteUrl(req)}/admin`, text: 'Open admin panel' },
        footer: 'Automatic alert from JobNexa24. Reply to this email to write to the student.',
      }),
    });
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('[student-alert]', e.message);
    return res.status(500).json({ error: 'Email not sent' });
  }
}
