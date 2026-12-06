// Every call to Supabase lives here. Tables and rules: supabase/schema.sql.
import { MAX_RESUME_KB } from '../config';
import { supabase } from './supabase';

export const configured = Boolean(supabase);

function db() {
  if (!supabase) throw new Error('Accounts are not set up yet. Add the Supabase keys (see SETUP.md).');
  return supabase;
}
const check = ({ data, error }) => {
  if (error) throw new Error(friendly(error.message));
  return data;
};
function friendly(msg = '') {
  if (/profiles_mobile_key|Database error saving new user/i.test(msg)) return 'This mobile number is already registered.';
  if (/Invalid login credentials/i.test(msg)) return 'Email or password is incorrect.';
  if (/Email not confirmed/i.test(msg)) return 'Please open the link we emailed you to confirm your account, then log in.';
  if (/already registered|already been registered/i.test(msg)) return 'This email is already registered. Log in instead.';
  if (/rate limit|too many/i.test(msg)) return 'Too many tries. Please wait a few minutes and try again.';
  if (/Failed to fetch|NetworkError|Load failed/i.test(msg)) return 'No internet connection. Please try again.';
  return msg || 'Something went wrong. Please try again.';
}

const hhmm = (t) => (t ? t.slice(0, 5) : null);

// ---------- Auth ----------
export async function getSessionUser() {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.user || null;
}

export function onAuthChange(cb) {
  if (!supabase) return () => {};
  const { data } = supabase.auth.onAuthStateChange((event, session) => cb(event, session?.user || null));
  return () => data.subscription.unsubscribe();
}

export async function signUp({ email, password, name, mobile, qualification, college, passoutYear, city, skills }) {
  const data = check(await db().auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      emailRedirectTo: `${window.location.origin}/login`,
      data: { name: name.trim(), mobile, qualification, college: college.trim(), passout_year: passoutYear, city: city.trim(), skills: skills.trim() },
    },
  }));
  // With email confirmation on, Supabase hides whether the email was already used (no identities).
  if (data.user && data.user.identities?.length === 0) throw new Error('This email is already registered. Log in instead.');
  return { user: data.user, needsConfirm: !data.session };
}

export async function signIn(email, password) {
  return check(await db().auth.signInWithPassword({ email: email.trim().toLowerCase(), password })).user;
}

export async function signOut() {
  if (supabase) await supabase.auth.signOut();
}

// true / false, or null when it cannot be checked (supabase/schema.sql: email_registered not installed, no network).
export async function emailRegistered(email) {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('email_registered', { p_email: email.trim().toLowerCase() });
  return error ? null : data === true;
}

export async function sendReset(email) {
  // Tell the student when the email has no account.
  if (await emailRegistered(email) === false) throw new Error('This email is not registered. Check the spelling or create a new account.');
  check(await db().auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo: `${window.location.origin}/reset-password?step=new` }));
}

export async function setPassword(password) {
  check(await db().auth.updateUser({ password }));
}

export async function changeEmail(email) {
  check(await db().auth.updateUser({ email: email.trim().toLowerCase() }, { emailRedirectTo: `${window.location.origin}/profile` }));
}

// ---------- Load everything for one student ----------
export async function loadAccount(authUser) {
  const s = db();
  const id = authUser.id;
  const [profile, sub, apps, saved, tracked, interviews, prep] = await Promise.all([
    s.from('profiles').select('*').eq('id', id).maybeSingle(),
    s.from('subscriptions').select('ends_at').eq('user_id', id).maybeSingle(),
    s.from('applications').select('job_id, plan, applied_at, interview_date, interview_time').eq('user_id', id).order('applied_at', { ascending: false }),
    s.from('saved_jobs').select('job_id, job').eq('user_id', id).order('created_at', { ascending: false }),
    s.from('tracked_jobs').select('job, applied_at, interview_date, interview_time').eq('user_id', id).order('applied_at', { ascending: false }),
    s.from('interviews').select('id, company, title, date, time, mode, place, topic').eq('user_id', id).order('date'),
    s.from('prep_progress').select('data').eq('user_id', id).maybeSingle(),
  ].map((q) => q.then(check)));
  if (!profile) throw new Error('Your profile was not found. Please contact support.');
  return {
    id,
    email: authUser.email,
    name: profile.name,
    mobile: profile.mobile,
    qualification: profile.qualification || '',
    college: profile.college || '',
    passoutYear: profile.passout_year || '',
    city: profile.city || '',
    skills: profile.skills || '',
    regNo: profile.reg_no || '',
    resume: profile.resume_path ? { name: profile.resume_name, path: profile.resume_path } : null,
    subscription: sub ? { endsAt: sub.ends_at } : null,
    applications: apps.map((a) => ({ jobId: a.job_id, plan: a.plan, appliedAt: a.applied_at, interviewDate: a.interview_date, interviewTime: hhmm(a.interview_time) })),
    saved: saved.filter((x) => !x.job).map((x) => x.job_id),
    savedReal: saved.filter((x) => x.job).map((x) => x.job),
    tracked: tracked.map((t) => ({ job: t.job, appliedAt: t.applied_at, interviewDate: t.interview_date, interviewTime: hhmm(t.interview_time) })),
    interviews: interviews.map((i) => ({ ...i, time: hhmm(i.time), mode: i.mode || '', place: i.place || '', topic: i.topic || 'hr' })),
    prep: prep?.data || {},
  };
}

// ---------- Profile and resume ----------
export async function saveProfile(id, f) {
  check(await db().from('profiles').update({
    name: f.name.trim(), mobile: f.mobile, qualification: f.qualification || null, college: f.college.trim() || null,
    passout_year: f.passoutYear || null, city: f.city.trim() || null, skills: f.skills.trim() || null,
  }).eq('id', id));
}

const TYPES = { pdf: 'application/pdf', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };

export function checkResume(file) {
  const ext = (file.name.match(/\.(pdf|docx?)$/i) || [])[1];
  if (!ext) throw new Error('Upload a PDF, DOC or DOCX file.');
  if (file.size > MAX_RESUME_KB * 1024) throw new Error(`Resume must be smaller than ${MAX_RESUME_KB} KB.`);
  return file;
}

export async function uploadResume(id, file) {
  checkResume(file);
  const ext = file.name.match(/\.(pdf|docx?)$/i)[1].toLowerCase();
  const path = `${id}/resume.${ext}`;
  check(await db().storage.from('resumes').upload(path, file, { upsert: true, contentType: TYPES[ext] }));
  const name = file.name.slice(0, 200);
  check(await db().from('profiles').update({ resume_path: path, resume_name: name }).eq('id', id));
  return { name, path };
}

export async function resumeLink(path) {
  return check(await db().storage.from('resumes').createSignedUrl(path, 300)).signedUrl;
}

// ---------- Jobs, interviews, practice ----------
export async function applyDirect(jobId, { mobile, note, interviewDate, interviewTime }) {
  return check(await db().rpc('apply_direct', {
    p_job_id: jobId, p_mobile: mobile, p_note: note || '', p_interview_date: interviewDate || null, p_interview_time: interviewTime || null,
  }));
}

export const addSaved = async (id, jobId, job = null) => check(await db().from('saved_jobs').upsert({ user_id: id, job_id: jobId, job }));
export const removeSaved = async (id, jobId) => check(await db().from('saved_jobs').delete().eq('user_id', id).eq('job_id', jobId));

export const addTracked = async (id, job) => check(await db().from('tracked_jobs').upsert({ user_id: id, job_id: job.id, job }));
export const removeTracked = async (id, jobId) => check(await db().from('tracked_jobs').delete().eq('user_id', id).eq('job_id', jobId));
export const setTrackedInterview = async (id, jobId, date, time) =>
  check(await db().from('tracked_jobs').update({ interview_date: date, interview_time: time }).eq('user_id', id).eq('job_id', jobId));

export async function upsertInterview(id, { id: rowId, company, title, date, time, mode, place, topic }) {
  return check(await db().from('interviews').upsert({ id: rowId, user_id: id, company, title, date, time, mode, place, topic }));
}
export const deleteInterview = async (rowId) => check(await db().from('interviews').delete().eq('id', rowId));

export const savePrep = async (id, data) => check(await db().from('prep_progress').upsert({ user_id: id, data, updated_at: new Date().toISOString() }));
