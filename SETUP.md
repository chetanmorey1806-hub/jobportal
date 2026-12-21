# JobNexa24 setup

## 1. Supabase (accounts and data)

1. Create a free project at https://supabase.com (pick the Mumbai region for India).
2. **SQL Editor → New query**, paste all of `supabase/schema.sql`, click **Run**.
   This creates the tables, the security rules (each student sees only their own data),
   the free-application limit, and the private `resumes` storage bucket. Running it again is safe.
3. **Authentication → URL Configuration**
   - Site URL: your live site, for example `https://your-app.vercel.app`
   - Redirect URLs: add `https://your-app.vercel.app/**` and `http://localhost:5173/**`
4. **Authentication → Sign In / Providers → Email**
   - "Confirm email" ON (recommended): students must open the emailed link before logging in.
   - The built-in email sender allows only a few emails per hour. Before launch, add your own SMTP
     (Authentication → Emails → SMTP settings), for example Resend, Brevo or Amazon SES.
5. **Project Settings → API**: copy the Project URL and the anon (publishable) key.

## 2. Local

```bash
cp .env.example .env      # paste the two values
npm install
npm run dev               # http://localhost:5173
```

## 3. Vercel

Project → Settings → Environment Variables: add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
for Production and Preview, then redeploy (Vite reads them at build time).

## Notes

- Premium (₹199) is stored in the `subscriptions` table. Students can read it but cannot write it.
  The payment gateway (later) will write it from the server with the service_role key.
  To give someone premium by hand: Table Editor → subscriptions → insert `user_id` and `ends_at`.
- The free limit (5) is enforced in the `apply_direct` SQL function. If you change
  `FREE_APPLICATIONS` in `src/config.js`, change the 5 in `supabase/schema.sql` too and run it again.
- Students log in with email and password. "Forgot password" sends a reset link.

## Notifications (job alerts, application status, interview reminders)

1. SQL Editor: run `supabase/notifications.sql` (after `employers.sql`, `walkin.sql` and `online-interview.sql`).
2. Vercel → Environment Variables (Production), copy from your local `.env`: `VAPID_PRIVATE_KEY`, `CRON_SECRET`.
   Also needed: `SUPABASE_SERVICE_ROLE_KEY`, and `GMAIL_USER` + `GMAIL_APP_PASSWORD` for email (see `api/_mail.js`).
   Optional: `SITE_URL` (default https://jobnexa24.com), `MAIL_DAILY_LIMIT` (default 300).
3. Redeploy. `vercel.json` runs `/api/deliver` every day at about 7:30 am and 6 pm India time.
4. For govt exam date and application tracker reminders: run `supabase/student-reminders.sql` (after `notifications.sql`).
   Until then students can still save the dates; only the reminders are not sent.

## Job reports

SQL Editor: run `supabase/job-reports.sql` (after `employers.sql` and `free-access.sql`). Students' reports appear in Admin panel → Reports.
