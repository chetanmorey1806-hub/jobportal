// Sends waiting notifications (supabase/notifications.sql) to phones (web push) and email.
//   POST, logged-in user: right after a job is approved or an applicant's status changes (src/lib/api.js → deliver).
//   GET, Vercel Cron (vercel.json): morning and evening. Also queues interview reminders and sends job-alert emails.
// Vercel → Environment Variables: SUPABASE_SERVICE_ROLE_KEY, VAPID_PRIVATE_KEY (phone), CRON_SECRET (schedule),
// and the email settings in api/_mail.js. Anything missing is skipped; the bell in the app works without them.
import * as webpush from 'web-push';
import { VAPID_PUBLIC_KEY, SUPPORT_EMAIL } from '../src/config.js';
import { esc, layout, mailReady, sendMail, supa, tokenOf } from './_mail.js';

export const config = { maxDuration: 60 };

const SITE = (process.env.SITE_URL || 'https://jobnexa24.com').replace(/\/$/, '');
// The address comes from the browser, so only real push services are contacted.
const PUSH_HOSTS = /(^|\.)(googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)$/;
const allowed = (endpoint) => { try { const u = new URL(endpoint); return u.protocol === 'https:' && PUSH_HOSTS.test(u.hostname); } catch { return false; } };

async function pool(items, size, fn) {
  const queue = [...items];
  await Promise.all(Array.from({ length: size }, async () => { while (queue.length) await fn(queue.shift()); }));
}

async function sendPushes(db, rpc) {
  if (!process.env.VAPID_PRIVATE_KEY) return 0;
  webpush.setVapidDetails(`mailto:${SUPPORT_EMAIL}`, VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
  let sent = 0;
  for (let round = 0; round < 10; round += 1) {
    const rows = await rpc('claim_pushes', { p_limit: 200 });
    const jobs = rows.flatMap((n) => (n.subs || []).filter((s) => allowed(s.endpoint)).map((s) => [n, s]));
    await pool(jobs, 20, async ([n, sub]) => {
      try {
        await webpush.sendNotification(sub, JSON.stringify({ title: n.title, body: n.body, url: n.url, tag: n.id }), { TTL: 43200, urgency: n.kind === 'job' ? 'normal' : 'high', timeout: 8000 });
        sent += 1;
      } catch (e) {
        // 404 / 410: the student removed the app or blocked notifications on that phone.
        if (e.statusCode === 404 || e.statusCode === 410) {
          await fetch(`${db.url}/rest/v1/push_subscriptions?endpoint=eq.${encodeURIComponent(sub.endpoint)}`, { method: 'DELETE', headers: db.headers }).catch(() => {});
        } else console.error('[deliver] push', e.statusCode || e.message);
      }
    });
    if (rows.length < 200) break;
  }
  return sent;
}

const FOOTER = 'You can turn these emails off in JobNexa24 → Notifications.';
export function mailFor(list) {
  const [n] = list;
  const hi = `Hello ${esc(String(n.name || '').trim().split(/\s+/)[0])},`;
  if (n.kind === 'job') {
    const many = list.length > 1;
    return {
      subject: many ? `${list.length} new jobs for you on JobNexa24` : n.title,
      html: layout({
        heading: many ? `${list.length} new jobs for you` : 'A new job for you',
        intro: `${hi} these match your job alert.`,
        rows: list.slice(0, 20).map((j) => [j.title.replace(/^New job: /, ''), j.body]),
        button: { href: SITE + (many ? '/jobs' : n.url), text: many ? 'See the jobs' : 'See the job' },
        footer: FOOTER,
      }),
    };
  }
  return {
    subject: `${n.title} ${n.kind === 'status' ? '– ' : '· '}${n.body.split('. ')[0]}`.slice(0, 150),
    html: layout({ heading: n.title, intro: `${hi} ${esc(n.body)}`, rows: [], button: { href: SITE + n.url, text: n.kind === 'status' ? 'See your application' : 'See details' }, footer: FOOTER }),
  };
}

async function sendEmails(rpc, withJobs) {
  if (!mailReady()) return 0;
  const rows = await rpc('claim_emails', { p_jobs: withJobs, p_limit: 60, p_daily: Number(process.env.MAIL_DAILY_LIMIT) || 300 });
  // One email per status or reminder; all new jobs of one student together.
  const mails = new Map();
  rows.forEach((r) => { const k = r.kind === 'job' ? r.user_id : r.id; mails.set(k, [...(mails.get(k) || []), r]); });
  let sent = 0;
  await pool(mails.values(), 4, async (list) => {
    try { await sendMail({ to: list[0].email, ...mailFor(list) }); sent += 1; } catch (e) {
      console.error('[deliver] email', e.message);
      await rpc('release_emails', { p_ids: list.map((r) => r.id) }).catch(() => {});
    }
  });
  return sent;
}

export default async function handler(req, res) {
  const db = supa();
  if (!db) return res.status(204).end();
  const cron = req.method === 'GET';
  if (!cron && req.method !== 'POST') return res.status(405).json({ error: 'Not allowed' });
  const rpc = async (name, args) => {
    const r = await fetch(`${db.url}/rest/v1/rpc/${name}`, { method: 'POST', headers: { ...db.headers, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });
    if (!r.ok) throw new Error(`${name} ${r.status}`);
    const text = await r.text();
    return text ? JSON.parse(text) : null;
  };
  try {
    if (cron) {
      if (!process.env.CRON_SECRET || tokenOf(req) !== process.env.CRON_SECRET) return res.status(401).json({ error: 'Not allowed' });
      await rpc('queue_interview_reminders', {});
      // Exam dates and tracker dates the students saved (supabase/student-reminders.sql). Skipped until that file is run.
      await rpc('queue_student_reminders', {}).catch((e) => console.error('[deliver] student reminders', e.message));
    } else if (!(await db.userFromToken(tokenOf(req)))) return res.status(401).json({ error: 'Please log in again.' });

    const results = await Promise.allSettled([sendPushes(db, rpc), sendEmails(rpc, cron)]);
    results.filter((r) => r.status === 'rejected').forEach((r) => console.error('[deliver]', r.reason?.message));
    const [pushed, emailed] = results.map((r) => r.value ?? null);
    return res.status(results.every((r) => r.status === 'rejected') ? 500 : 200).json({ pushed, emailed });
  } catch (e) {
    console.error('[deliver]', e.message);
    return res.status(500).json({ error: 'Not sent' });
  }
}
