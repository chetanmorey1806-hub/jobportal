import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { FREE_APPLICATIONS, SUBSCRIPTION_ENABLED } from '../config';
import { jobById } from '../data/jobs';
import { syncPush, unlinkPush } from '../lib/push';
import { finishDay } from '../lib/daily';
import * as api from '../lib/api';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

// For the admin's Students list: one "open" per device per day is enough.
const todayKey = () => new Date().toLocaleDateString('en-CA');
function noteOpen(id, kind = 'open') {
  const key = `jn-open-${id}`;
  if (kind === 'open' && localStorage.getItem(key) === todayKey()) return;
  try { localStorage.setItem(key, todayKey()); } catch { /* private mode */ }
  api.logEvent(id, kind);
}

const isPremium = (u) => Boolean(u?.subscription && new Date(u.subscription.endsAt) > new Date());
const freeUsed = (u) => u.applications.filter((a) => a.plan === 'free').length;

const KEEP = ['id', 'dbId', 'posted', 'title', 'company', 'place', 'type', 'mode', 'category', 'salary', 'entry', 'source', 'sourceUrl', 'applyUrl', 'postedAt', 'real'];
const snapshot = (job) => Object.fromEntries(KEEP.filter((k) => job[k] !== undefined).map((k) => [k, job[k]]));
const flip = (list = [], key) => (list.includes(key) ? list.filter((x) => x !== key) : [...list, key]);
// crypto.randomUUID needs https; this fallback keeps local testing over the network working.
const uuid = () => (crypto.randomUUID ? crypto.randomUUID()
  : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16)));

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(api.configured);
  const [toast, setToast] = useState(null);
  const userRef = useRef(null);
  userRef.current = user;

  const notify = useCallback((text) => setToast({ text, at: Date.now() }), []);
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const load = useCallback(async (authUser) => {
    if (!authUser) { setUser(null); return null; }
    const account = await api.loadAccount(authUser);
    setUser(account);
    return account;
  }, []);

  useEffect(() => {
    let alive = true;
    api.getSessionUser().then((u) => { if (u) noteOpen(u.id); return alive && load(u); }).catch((e) => alive && notify(e.message)).finally(() => alive && setLoading(false));
    // Supabase calls this on login, logout, token refresh and email changes (also from other tabs).
    const stop = api.onAuthChange((event, authUser) => {
      if (event === 'SIGNED_OUT') setUser(null);
      else if (event === 'USER_UPDATED' && authUser) setUser((u) => (u ? { ...u, email: authUser.email } : u));
      else if (event === 'SIGNED_IN' && authUser && userRef.current?.id !== authUser.id) {
        // Supabase asks not to await other Supabase calls inside this callback.
        setTimeout(() => load(authUser).catch((e) => notify(e.message)), 0);
      }
    });
    return () => { alive = false; stop(); };
  }, [load, notify]);

  // Keep phone notifications linked to the student who is logged in here.
  const studentId = user?.role === 'student' ? user.id : null;
  useEffect(() => { if (studentId) syncPush(); }, [studentId]);
  // Invite link (/register?ref=JN24..): link the friend who invited this student, once.
  useEffect(() => {
    const code = studentId && localStorage.getItem('jn-ref');
    if (!code) return;
    api.claimReferral(code).then(() => localStorage.removeItem('jn-ref')).catch(() => {});
  }, [studentId]);

  const value = useMemo(() => {
    const me = () => {
      const u = userRef.current;
      if (!u) throw new Error('Please log in again.');
      return u;
    };
    // Show the change at once, save in the background, and undo it if saving fails.
    const optimistic = (change, save) => {
      const before = me();
      const after = change(before);
      setUser(after);
      save(before.id, after).catch((e) => {
        setUser((now) => (now?.id === before.id ? before : now));
        notify(`Not saved: ${e.message}`);
      });
    };
    const savePrep = (change) => optimistic(
      (u) => ({ ...u, prep: change(u.prep || {}) }),
      (id, u) => api.savePrep(id, u.prep),
    );

    return {
      user,
      loading,
      toast,
      notify,
      configured: api.configured,
      premium: isPremium(user),
      // With subscriptions off there is no limit, so nothing ever counts down to zero.
      unlimited: !SUBSCRIPTION_ENABLED || isPremium(user),
      freeLeft: user ? Math.max(0, FREE_APPLICATIONS - freeUsed(user)) : FREE_APPLICATIONS,

      // Returns { needsConfirm } when Supabase must first confirm the email.
      async register(form, resumeFile) {
        const { user: authUser, needsConfirm } = await api.signUp(form);
        if (needsConfirm) return { needsConfirm: true };
        noteOpen(authUser.id, 'register');
        let resumeError = null;
        if (resumeFile) { try { await api.uploadResume(authUser.id, resumeFile); } catch (e) { resumeError = e.message; } }
        await load(authUser);
        return { needsConfirm: false, resumeError };
      },
      // Company sign-up (/employer/register).
      async registerEmployer(form) {
        const { user: authUser, needsConfirm } = await api.signUpEmployer(form);
        if (needsConfirm) return { needsConfirm: true };
        noteOpen(authUser.id, 'register');
        await load(authUser);
        return { needsConfirm: false };
      },
      async updateEmployer(fields) {
        const u = me();
        await api.saveEmployer(u.id, fields);
        setUser((now) => ({ ...now, ...fields, name: fields.contactName, mobile: fields.phone }));
      },
      // Apply to a job a company posted on JobNexa24. `job` is the posted job (id 'jn-…').
      async applyPosted(job, note) {
        const u = me();
        if (u.role === 'employer') throw new Error('Company accounts cannot apply. Log in with a student account.');
        if (u.postedApps?.some((a) => a.jobId === job.id)) throw new Error('You have already applied to this job.');
        await api.applyPosted(job.dbId, note);
        setUser((now) => ({ ...now, postedApps: [{ jobId: job.id, status: 'applied', appliedAt: new Date().toISOString(), job }, ...(now.postedApps || [])] }));
      },
      async login(email, password) {
        const authUser = await api.signIn(email, password);
        noteOpen(authUser.id, 'login');
        await load(authUser);
      },
      async logout() { if (user?.role === 'student') await unlinkPush(); await api.signOut(); setUser(null); },
      async deleteAccount(password) {
        const { id } = me();
        await api.deleteAccount(password);
        await unlinkPush(); // the server side is gone already; this clears the browser
        try { [`jk-resume-${id}`, `jn-open-${id}`].forEach((k) => localStorage.removeItem(k)); } catch { /* private mode */ }
        setUser(null);
      },
      sendReset: api.sendReset,
      setPassword: api.setPassword,
      resumeLink: api.resumeLink,

      // Returns true when a confirmation email was sent for a new address.
      async updateProfile(fields) {
        const u = me();
        await api.saveProfile(u.id, fields);
        const emailChanged = fields.email && fields.email.trim().toLowerCase() !== u.email;
        if (emailChanged) await api.changeEmail(fields.email);
        setUser((now) => ({ ...now, ...fields, email: now.email }));
        return emailChanged;
      },
      // Profile → "Let companies find me" (supabase/candidates.sql).
      async setOpenToCompanies(on) {
        const u = me();
        await api.setOpenToCompanies(u.id, on);
        setUser((now) => ({ ...now, openToCompanies: on }));
      },
      async uploadResume(file) {
        const resume = await api.uploadResume(me().id, file);
        setUser((now) => ({ ...now, resume }));
        return resume;
      },

      toggleSave(jobId) {
        const on = me().saved.includes(jobId);
        optimistic((u) => ({ ...u, saved: flip(u.saved, jobId) }), (id) => (on ? api.removeSaved(id, jobId) : api.addSaved(id, jobId)));
      },
      toggleSaveReal(job) {
        const on = me().savedReal.some((x) => x.id === job.id);
        const copy = snapshot(job);
        optimistic(
          (u) => ({ ...u, savedReal: on ? u.savedReal.filter((x) => x.id !== job.id) : [copy, ...u.savedReal] }),
          (id) => (on ? api.removeSaved(id, job.id) : api.addSaved(id, job.id, copy)),
        );
      },
      trackJob(job) {
        if (me().tracked.some((t) => t.job.id === job.id)) return;
        const copy = snapshot(job);
        optimistic((u) => ({ ...u, tracked: [{ job: copy, appliedAt: new Date().toISOString() }, ...u.tracked] }), (id) => api.addTracked(id, copy));
      },
      untrackJob(jobId) {
        optimistic((u) => ({ ...u, tracked: u.tracked.filter((t) => t.job.id !== jobId) }), (id) => api.removeTracked(id, jobId));
      },
      setInterview(jobId, interviewDate, interviewTime) {
        optimistic(
          (u) => ({ ...u, tracked: u.tracked.map((t) => (t.job.id === jobId ? { ...t, interviewDate, interviewTime } : t)) }),
          (id) => api.setTrackedInterview(id, jobId, interviewDate, interviewTime),
        );
      },

      saveInterview(data) {
        const entry = { id: data.id || uuid(), company: data.company, title: data.title, date: data.date, time: data.time, mode: data.mode, place: data.place, topic: data.topic };
        optimistic(
          (u) => {
            const has = u.interviews.some((x) => x.id === entry.id);
            const list = has ? u.interviews.map((x) => (x.id === entry.id ? entry : x)) : [...u.interviews, entry];
            return { ...u, interviews: list.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)) };
          },
          (id) => api.upsertInterview(id, entry),
        );
      },
      removeInterview(rowId) {
        optimistic(
          (u) => {
            const { [rowId]: _gone, ...checks } = u.prep?.checks || {};
            return { ...u, interviews: u.interviews.filter((x) => x.id !== rowId), prep: { ...u.prep, checks } };
          },
          async (id, u) => { await api.deleteInterview(rowId); await api.savePrep(id, u.prep); },
        );
      },

      // Interview preparation progress
      toggleCheck: (rowId, key) => savePrep((p) => ({ ...p, checks: { ...p.checks, [rowId]: flip(p.checks?.[rowId], key) } })),
      toggleDone: (key) => savePrep((p) => ({ ...p, done: flip(p.done, key) })),
      saveScore: (topic, score) => savePrep((p) => ({ ...p, scores: { ...p.scores, [topic]: Math.max(score, p.scores?.[topic] ?? 0) } })),
      saveMock: (topic, good, total) => savePrep((p) => ({ ...p, mocks: [{ topic, good, total, at: new Date().toISOString() }, ...(p.mocks || [])].slice(0, 20) })),
      // Daily practice streak (lib/daily.js).
      finishDaily: (score) => savePrep((p) => ({ ...p, daily: finishDay(p.daily, score) })),

      // Application tracker: the student's own stage, note and next date for each applied job.
      // Kept in prep_progress so it works without a new table; supabase/student-reminders.sql reads `next`.
      setAppTrack: (jobId, patch) => savePrep((p) => {
        const now = { ...p.apps?.[jobId], ...patch };
        if (now.note) now.note = now.note.slice(0, 300);
        return { ...p, apps: { ...p.apps, [jobId]: now } };
      }),

      // Govt exam dates the student copied from the official notice (form last date, admit card, exam).
      saveExamDates: (examId, name, dates) => savePrep((p) => ({
        ...p,
        exams: [
          ...(p.exams || []).filter((x) => x.exam !== examId),
          ...dates.filter((d) => d.date).map((d) => ({ id: `${examId}:${d.kind}`, exam: examId, name: name.slice(0, 80), kind: d.kind, date: d.date })),
        ].sort((a, b) => a.date.localeCompare(b.date)).slice(-60),
      })),
      removeExamDate: (id) => savePrep((p) => ({ ...p, exams: (p.exams || []).filter((x) => x.id !== id) })),

      // The server checks the free limit; throws Error('LIMIT') when it is used up.
      async apply(jobId, details) {
        const u = me();
        if (u.role === 'employer') throw new Error('Company accounts cannot apply. Log in with a student account.');
        if (u.applications.some((a) => a.jobId === jobId)) throw new Error('You have already applied to this job.');
        const { date, time } = jobById(jobId).interview;
        const plan = await api.applyDirect(jobId, { ...details, interviewDate: date, interviewTime: time });
        setUser((now) => ({
          ...now,
          applications: [{ jobId, plan, appliedAt: new Date().toISOString(), interviewDate: date, interviewTime: time }, ...now.applications],
        }));
      },
    };
  }, [user, loading, toast, notify, load]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
