// Shared helpers for the email functions in /api. Files starting with "_" are not deployed as their own endpoint.
//
// Email is sent from the JobNexa24 Gmail with an App Password. Vercel → Settings → Environment Variables:
//   GMAIL_USER          jobnexa24@gmail.com
//   GMAIL_APP_PASSWORD  16-letter App Password (Google Account → Security → 2-Step Verification → App passwords)
//   ADMIN_EMAIL         optional; where admin alerts go. Default: GMAIL_USER, else jobnexa24@gmail.com
// If GMAIL_* is not set but RESEND_API_KEY is, Resend is used instead (MAIL_FROM optional).
// The database lookups need SUPABASE_SERVICE_ROLE_KEY (server only, never VITE_).
import nodemailer from 'nodemailer';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const adminEmail = () => process.env.ADMIN_EMAIL || process.env.GMAIL_USER || 'jobnexa24@gmail.com';
export const mailReady = () => Boolean((process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD) || process.env.RESEND_API_KEY);

let transport;
// { to, subject, html, replyTo } → resolves when sent, throws when not.
export async function sendMail({ to, subject, html, replyTo }) {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (user && pass) {
    transport ||= nodemailer.createTransport({ service: 'gmail', auth: { user, pass: pass.replace(/\s+/g, '') } });
    await transport.sendMail({ from: `JobNexa24 <${user}>`, to, subject, html, ...(replyTo && { replyTo }) });
    return;
  }
  const resend = process.env.RESEND_API_KEY;
  if (!resend) throw new Error('Email is not set up');
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${resend}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: process.env.MAIL_FROM || 'JobNexa24 <onboarding@resend.dev>', to: [to], subject, html, ...(replyTo && { reply_to: replyTo }) }),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}: ${await r.text()}`);
}

// Supabase REST with the service key.
export function supa() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  // New secret keys (sb_secret_…) go only in the apikey header; old service_role JWTs also go in Authorization.
  const headers = key.startsWith('sb_') ? { apikey: key } : { apikey: key, Authorization: `Bearer ${key}` };
  return {
    url,
    headers,
    async get(path) {
      const r = await fetch(`${url}${path}`, { headers });
      if (!r.ok) throw new Error(`${path.split('?')[0]} ${r.status}`);
      return r.json();
    },
    // The logged-in user behind a browser token, or null.
    async userFromToken(token) {
      if (!token) return null;
      const r = await fetch(`${url}/auth/v1/user`, { headers: { apikey: key, Authorization: `Bearer ${token}` } });
      return r.ok ? r.json() : null;
    },
  };
}

export const istTime = (d = new Date()) => new Date(d).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true });
export const siteUrl = (req) => `https://${req.headers['x-forwarded-host'] || req.headers.host || 'jobnexa24.com'}`;
export const bodyOf = (req) => (typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {}));
export const tokenOf = (req) => String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');

// A simple branded email: heading, intro line, a details table and one button.
export function layout({ heading, intro, rows, button, footer }) {
  return `
    <div style="font-family:Arial,sans-serif;max-width:560px;color:#151b33">
      <h2 style="color:#021f6b;margin:0 0 6px">${esc(heading)}</h2>
      <p style="margin:0 0 14px">${intro}</p>
      <table style="border-collapse:collapse;width:100%">
        ${rows.filter(([, v]) => v).map(([k, v]) => `<tr><td style="padding:6px 10px;border:1px solid #dfe3ef;background:#f0f2f9;width:150px"><b>${esc(k)}</b></td><td style="padding:6px 10px;border:1px solid #dfe3ef">${esc(v)}</td></tr>`).join('')}
      </table>
      ${button ? `<p style="margin:18px 0"><a href="${button.href}" style="background:#1d4fd7;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none;font-weight:bold">${esc(button.text)}</a></p>` : ''}
      ${footer ? `<p style="color:#565d78;font-size:12px">${esc(footer)}</p>` : ''}
    </div>`;
}
