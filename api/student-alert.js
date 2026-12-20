// POST /api/student-alert { kind: 'register' | 'login' } — when a student registers or logs in, emails the admin
// and the student (a welcome email on registration, a login confirmation on login).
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

    const [[profile], companies, admins, events, firsts] = await Promise.all([
      db.get(`/rest/v1/profiles?id=eq.${id}&select=name,mobile,reg_no,qualification,college,passout_year,city`),
      db.get(`/rest/v1/employers?id=eq.${id}&select=id`).catch(() => []),
      db.get(`/rest/v1/admins?user_id=eq.${id}&select=user_id`).catch(() => []),
      db.get(`/rest/v1/login_events?user_id=eq.${id}&kind=eq.${kind}&select=created_at,device,model,browser,app&order=created_at.desc&limit=2`).catch(() => null),
      db.get(`/rest/v1/login_events?user_id=eq.${id}&kind=in.(register,login)&select=kind&limit=2`).catch(() => null),
    ]);
    // Students only: no emails for company or admin logins.
    if (!profile || companies.length || admins.length) return res.status(204).end();
    // Skip repeats: a second login within a few minutes is not worth another email.
    if (events?.[1] && Date.now() - new Date(events[1].created_at) < GAP_MIN * 60_000) return res.status(204).end();

    const ev = events?.[0] || {};
    const device = [ev.device, ev.model].filter(Boolean).join(' · ');
    const isNew = kind === 'register';
    // When Supabase asks for email confirmation, the first login is the real start: welcome them then.
    const welcome = isNew || (Array.isArray(firsts) && firsts.length === 1);
    const name = profile.name || user.email;
    const site = siteUrl(req);
    const mails = [];
    mails.push(sendMail({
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
    }));

    // The student's own email.
    const first = esc(String(name).trim().split(/\s+/)[0]);
    mails.push(sendMail({
      to: user.email,
      replyTo: adminEmail(),
      subject: welcome ? 'Congratulations! Your JobNexa24 registration is successful' : 'Login successful – JobNexa24',
      html: welcome
        ? layout({
          heading: `Welcome to JobNexa24, ${String(name).trim().split(/\s+/)[0]}!`,
          intro: `Congratulations ${first}, your registration is successfully done. Your account is ready: apply to jobs, see government job updates, build your resume and prepare for interviews.`,
          rows: [
            ['Name', profile.name], ['Registration no.', profile.reg_no], ['Email', user.email], ['Mobile', profile.mobile],
            ['Registered on', `${istTime(user.created_at)} (India time)`],
          ],
          button: { href: `${site}/jobs`, text: 'Find jobs now' },
          footer: 'Keep your profile and resume updated so companies can reach you quickly. Need help? Reply to this email.',
        })
        : layout({
          heading: 'Login successful',
          intro: `Hello ${first}, you logged in to your JobNexa24 account on ${istTime()} (India time).`,
          rows: [
            ['Name', profile.name], ['Registration no.', profile.reg_no], ['Email', user.email],
            ['Device', device], ['Browser', [ev.browser, ev.app].filter(Boolean).join(' · ')],
          ],
          button: { href: site, text: 'Open JobNexa24' },
          footer: `If this was not you, reset your password now at ${site}/reset-password or reply to this email.`,
        }),
    }));

    const results = await Promise.allSettled(mails);
    results.filter((r) => r.status === 'rejected').forEach((r) => console.error('[student-alert]', r.reason?.message));
    if (results.every((r) => r.status === 'rejected')) return res.status(502).json({ error: 'Email not sent' });
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('[student-alert]', e.message);
    return res.status(500).json({ error: 'Email not sent' });
  }
}
