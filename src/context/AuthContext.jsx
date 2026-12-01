import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { FREE_APPLICATIONS, SUBSCRIPTION_DAYS } from '../config';
import { jobById } from '../data/jobs';
import { demoHash, getSession, readDb, setSession, writeDb } from '../lib/store';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

const isPremium = (u) => Boolean(u?.subscription && new Date(u.subscription.endsAt) > new Date());
const freeUsed = (u) => u.applications.filter((a) => a.plan === 'free').length;
const loadUser = () => readDb().users.find((u) => u.id === getSession()) || null;

const KEEP = ['id', 'title', 'company', 'place', 'type', 'mode', 'category', 'salary', 'entry', 'source', 'sourceUrl', 'applyUrl', 'postedAt', 'real'];
const snapshot = (job) => Object.fromEntries(KEEP.filter((k) => job[k] !== undefined).map((k) => [k, job[k]]));

const flip = (list = [], key) => (list.includes(key) ? list.filter((x) => x !== key) : [...list, key]);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadUser);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const sync = () => setUser(loadUser());
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const notify = useCallback((text) => setToast({ text, at: Date.now() }), []);

  const value = useMemo(() => {
    // Always edit the freshest stored copy, so two open tabs cannot overwrite each other.
    const edit = (change) => {
      const db = readDb();
      const i = db.users.findIndex((u) => u.id === getSession());
      if (i < 0) throw new Error('Please log in again.');
      db.users[i] = change(db.users[i]);
      writeDb(db);
      setUser(db.users[i]);
    };

    const checkUnique = (users, { email, mobile }, exceptId) => {
      const others = users.filter((u) => u.id !== exceptId);
      if (others.some((u) => u.email === email)) throw new Error('This email is already registered.');
      if (others.some((u) => u.mobile === mobile)) throw new Error('This mobile number is already registered.');
    };

    return {
      user,
      toast,
      notify,
      premium: isPremium(user),
      freeLeft: user ? Math.max(0, FREE_APPLICATIONS - freeUsed(user)) : FREE_APPLICATIONS,

      register({ password, confirm, ...fields }) {
        const db = readDb();
        const data = { ...fields, email: fields.email.trim().toLowerCase() };
        checkUnique(db.users, data);
        const id = `u${Date.now()}${Math.random().toString(36).slice(2, 7)}`;
        const created = {
          ...data, id, passwordHash: demoHash(password, id),
          saved: [], applications: [], subscription: null,
        };
        db.users.push(created);
        writeDb(db);
        setSession(id);
        setUser(created);
      },

      login(identifier, password) {
        const key = identifier.trim().toLowerCase();
        const found = readDb().users.find((u) => u.email === key || u.mobile === key);
        if (!found || found.passwordHash !== demoHash(password, found.id)) {
          throw new Error('Email/mobile or password is incorrect.');
        }
        setSession(found.id);
        setUser(found);
      },

      logout() {
        setSession(null);
        setUser(null);
      },

      updateProfile(fields) {
        const data = { ...fields, email: fields.email.trim().toLowerCase() };
        checkUnique(readDb().users, data, user.id);
        edit((u) => ({ ...u, ...data }));
      },

      toggleSave(jobId) {
        edit((u) => ({
          ...u,
          saved: u.saved.includes(jobId) ? u.saved.filter((x) => x !== jobId) : [...u.saved, jobId],
        }));
      },

      // Real jobs can close any time, so a small copy is kept with the student.
      toggleSaveReal(job) {
        edit((u) => {
          const list = u.savedReal || [];
          const has = list.some((x) => x.id === job.id);
          return { ...u, savedReal: has ? list.filter((x) => x.id !== job.id) : [snapshot(job), ...list] };
        });
      },

      trackJob(job) {
        edit((u) => {
          const list = u.tracked || [];
          if (list.some((t) => t.job.id === job.id)) return u;
          return { ...u, tracked: [{ job: snapshot(job), appliedAt: new Date().toISOString() }, ...list] };
        });
      },

      untrackJob(id) {
        edit((u) => ({ ...u, tracked: (u.tracked || []).filter((t) => t.job.id !== id) }));
      },

      setInterview(id, interviewDate, interviewTime) {
        edit((u) => ({ ...u, tracked: (u.tracked || []).map((t) => (t.job.id === id ? { ...t, interviewDate, interviewTime } : t)) }));
      },

      saveInterview(data) {
        edit((u) => {
          const list = u.interviews || [];
          const { id = `int-${Date.now()}`, company, title, date, time, mode, place, topic } = data;
          const entry = { id, company, title, date, time, mode, place, topic };
          return { ...u, interviews: list.some((x) => x.id === id) ? list.map((x) => (x.id === id ? entry : x)) : [...list, entry] };
        });
      },

      removeInterview(id) {
        edit((u) => {
          const { [id]: _gone, ...checks } = u.prep?.checks || {};
          return { ...u, interviews: (u.interviews || []).filter((x) => x.id !== id), prep: { ...u.prep, checks } };
        });
      },

      // Interview preparation progress
      toggleCheck(id, key) {
        edit((u) => ({ ...u, prep: { ...u.prep, checks: { ...u.prep?.checks, [id]: flip(u.prep?.checks?.[id], key) } } }));
      },
      toggleDone(key) {
        edit((u) => ({ ...u, prep: { ...u.prep, done: flip(u.prep?.done, key) } }));
      },
      saveScore(topic, score) {
        edit((u) => ({ ...u, prep: { ...u.prep, scores: { ...u.prep?.scores, [topic]: Math.max(score, u.prep?.scores?.[topic] ?? 0) } } }));
      },
      saveMock(topic, good, total) {
        edit((u) => ({ ...u, prep: { ...u.prep, mocks: [{ topic, good, total, at: new Date().toISOString() }, ...(u.prep?.mocks || [])].slice(0, 20) } }));
      },

      apply(jobId, details) {
        edit((u) => {
          if (u.applications.some((a) => a.jobId === jobId)) throw new Error('You have already applied to this job.');
          const premium = isPremium(u);
          if (!premium && freeUsed(u) >= FREE_APPLICATIONS) throw new Error('LIMIT');
          const { date, time } = jobById(jobId).interview;
          const entry = {
            ...details, jobId, plan: premium ? 'premium' : 'free',
            appliedAt: new Date().toISOString(), interviewDate: date, interviewTime: time,
          };
          return { ...u, applications: [entry, ...u.applications] };
        });
      },

      activateSubscription(payment) {
        const endsAt = new Date();
        endsAt.setDate(endsAt.getDate() + SUBSCRIPTION_DAYS);
        edit((u) => ({ ...u, subscription: { paymentId: payment.id, endsAt: endsAt.toISOString() } }));
      },
    };
  }, [user, toast, notify]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
