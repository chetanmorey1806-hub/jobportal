// POST /api/delete-account { password } — permanently deletes the logged-in account (student or company).
// The resume files go first, then the login; every table row follows by "on delete cascade".
// Needs SUPABASE_SERVICE_ROLE_KEY in Vercel. Page: src/pages/DeleteAccount.jsx.
import { bodyOf, supa, tokenOf } from './_mail.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const db = supa();
  if (!db) return res.status(503).json({ error: 'Deleting is not available right now. Please email us instead.' });
  const json = { ...db.headers, 'Content-Type': 'application/json' };
  try {
    const user = await db.userFromToken(tokenOf(req));
    if (!user?.id || !user.email) return res.status(401).json({ error: 'Please log in again.' });

    // Ask for the password again, so nobody can delete the account from a phone left open.
    const password = String(bodyOf(req).password || '');
    if (!password) return res.status(400).json({ error: 'Enter your password.' });
    const login = await fetch(`${db.url}/auth/v1/token?grant_type=password`, { method: 'POST', headers: json, body: JSON.stringify({ email: user.email, password }) });
    if (login.status === 429) return res.status(429).json({ error: 'Too many tries. Please wait a few minutes.' });
    if (!login.ok) return res.status(403).json({ error: 'The password is incorrect.' });

    const admins = await db.get(`/rest/v1/admins?user_id=eq.${user.id}&select=user_id`);
    if (admins.length) return res.status(403).json({ error: 'An admin account cannot be deleted here.' });

    const list = await fetch(`${db.url}/storage/v1/object/list/resumes`, { method: 'POST', headers: json, body: JSON.stringify({ prefix: `${user.id}/`, limit: 100 }) });
    if (!list.ok) throw new Error(`list files ${list.status}`);
    const files = (await list.json()).map((f) => `${user.id}/${f.name}`);
    if (files.length) {
      const gone = await fetch(`${db.url}/storage/v1/object/resumes`, { method: 'DELETE', headers: json, body: JSON.stringify({ prefixes: files }) });
      if (!gone.ok) throw new Error(`delete files ${gone.status}`);
    }
    const del = await fetch(`${db.url}/auth/v1/admin/users/${user.id}`, { method: 'DELETE', headers: json, body: '{}' });
    if (!del.ok) throw new Error(`delete user ${del.status}`);
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('[delete-account]', e.message);
    return res.status(500).json({ error: 'Your account could not be deleted. Please try again, or email us.' });
  }
}
