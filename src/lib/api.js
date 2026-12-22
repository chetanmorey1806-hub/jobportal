// Every call to Supabase lives here. Tables and rules: supabase/schema.sql.
import { MAX_RESUME_KB, SUPPORT_EMAIL } from '../config';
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
  // Company accounts and admins (supabase/employers.sql). Errors here are ignored, so login keeps
  // working before that file has been run.
  const soft = (q) => q.then(({ data }) => data ?? null, () => null);
  const [employer, admin] = await Promise.all([
    soft(s.from('employers').select('*').eq('id', id).maybeSingle()),
    soft(s.from('admins').select('user_id').eq('user_id', id).maybeSingle()),
  ]);
  if (employer) return employerAccount(authUser, employer, Boolean(admin));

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
  const postedApps = (await soft(s.from('job_applications')
    .select('job_id, status, applied_at, job:posted_jobs(id, title, company, city, mode, type, status, last_date)')
    .eq('student_id', id).order('applied_at', { ascending: false }))) || [];
  return {
    id,
    role: 'student',
    isAdmin: Boolean(admin),
    email: authUser.email,
    name: profile.name,
    mobile: profile.mobile,
    qualification: profile.qualification || '',
    college: profile.college || '',
    passoutYear: profile.passout_year || '',
    city: profile.city || '',
    skills: profile.skills || '',
    regNo: profile.reg_no || '',
    openToCompanies: Boolean(profile.open_to_companies),
    resume: profile.resume_path ? { name: profile.resume_name, path: profile.resume_path } : null,
    subscription: sub ? { endsAt: sub.ends_at } : null,
    applications: apps.map((a) => ({ jobId: a.job_id, plan: a.plan, appliedAt: a.applied_at, interviewDate: a.interview_date, interviewTime: hhmm(a.interview_time) })),
    saved: saved.filter((x) => !x.job).map((x) => x.job_id),
    savedReal: saved.filter((x) => x.job).map((x) => x.job),
    tracked: tracked.map((t) => ({ job: t.job, appliedAt: t.applied_at, interviewDate: t.interview_date, interviewTime: hhmm(t.interview_time) })),
    interviews: interviews.map((i) => ({ ...i, time: hhmm(i.time), mode: i.mode || '', place: i.place || '', topic: i.topic || 'hr' })),
    prep: prep?.data || {},
    postedApps: postedApps.map((a) => ({ jobId: `jn-${a.job_id}`, status: a.status, appliedAt: a.applied_at, job: a.job ? toPosted(a.job) : null })),
  };
}

// A company account has none of the student lists; empty ones keep shared screens from breaking.
function employerAccount(authUser, e, isAdmin) {
  return {
    id: authUser.id,
    role: 'employer',
    isAdmin,
    email: authUser.email,
    name: e.contact_name,
    company: e.company,
    contactName: e.contact_name,
    phone: e.phone,
    mobile: e.phone,
    city: e.city || '',
    website: e.website || '',
    about: e.about || '',
    status: e.status,
    regNo: '',
    resume: null,
    subscription: null,
    applications: [], saved: [], savedReal: [], tracked: [], interviews: [], prep: {}, postedApps: [],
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

// ---------- Jobs posted on JobNexa24 by companies (supabase/employers.sql) ----------
const JOB_COLS = 'id, employer_id, company, title, city, mode, type, category, min_exp, salary_min, salary_max, openings, qualification, skills, description, last_date, status, reject_reason, created_at, updated_at, approved_at';
// Walk-in columns come from supabase/walkin.sql, interview_mode from supabase/online-interview.sql,
// office_address from supabase/office-address.sql. Until they are run, jobs load and save without them.
let walkinReady = true;
let onlineReady = true;
let addressReady = true;
const cols = () => `${JOB_COLS}${addressReady ? ', office_address' : ''}${walkinReady ? `, walkin_date, walkin_from, walkin_to, walkin_venue${onlineReady ? ', interview_mode' : ''}` : ''}`;
const missingCol = (e, re) => e && re.test(e.message || '') && ['42703', 'PGRST204'].includes(e.code);
// Runs a posted_jobs query; if newer columns are missing it retries without them.
async function jobsQuery(run) {
  let res = await run(cols());
  if (addressReady && missingCol(res.error, /office_address/)) { addressReady = false; res = await run(cols()); }
  if (onlineReady && missingCol(res.error, /interview_mode/)) { onlineReady = false; res = await run(cols()); }
  if (walkinReady && missingCol(res.error, /walkin/)) { walkinReady = false; onlineReady = false; res = await run(cols()); }
  return res;
}
const walkClock = (t) => (t ? String(t).slice(0, 5) : '');
const rupees = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
export function salaryText(min, max) {
  if (min && max) return min === max ? `${rupees(min)} a month` : `${rupees(min)} – ${rupees(max)} a month`;
  if (min) return `From ${rupees(min)} a month`;
  if (max) return `Up to ${rupees(max)} a month`;
  return '';
}

// Same shape as a live job, so search, cards and saving work the same way. `posted: true` marks it.
export function toPosted(r) {
  const postedAt = r.approved_at || r.created_at;
  return {
    id: `jn-${r.id}`,
    dbId: r.id,
    posted: true,
    title: r.title,
    company: r.company,
    place: r.city,
    city: r.city,
    mode: r.mode,
    type: r.type,
    category: r.category,
    entry: r.min_exp === 0,
    minExp: r.min_exp,
    salaryMin: r.salary_min,
    salaryMax: r.salary_max,
    salary: salaryText(r.salary_min, r.salary_max),
    openings: r.openings,
    qualification: r.qualification || '',
    skills: r.skills || '',
    description: r.description || '',
    lastDate: r.last_date,
    walkinDate: r.walkin_date || '',
    walkinFrom: walkClock(r.walkin_from),
    walkinTo: walkClock(r.walkin_to),
    walkinVenue: r.walkin_venue || '',
    officeAddress: r.office_address || '',
    interviewMode: r.walkin_date ? r.interview_mode || 'walkin' : '',
    status: r.status,
    rejectReason: r.reject_reason || '',
    postedAt,
    postedDaysAgo: postedAt ? Math.max(0, Math.floor((Date.now() - new Date(postedAt)) / 86400000)) : 999,
    createdAt: r.created_at,
    source: 'JobNexa24',
  };
}

// Approved jobs that are still open. Empty list when the tables are not set up yet.
export async function listPostedJobs() {
  if (!supabase) return [];
  const { data, error } = await jobsQuery((c) => supabase.from('posted_jobs').select(c)
    .eq('status', 'approved').order('approved_at', { ascending: false }).limit(300));
  return error ? [] : data.map(toPosted);
}

export async function getPostedJob(dbId) {
  if (!/^[0-9a-f-]{36}$/i.test(dbId)) return null;
  const data = check(await jobsQuery((c) => db().from('posted_jobs').select(c).eq('id', dbId).maybeSingle()));
  return data ? toPosted(data) : null;
}

export async function applyPosted(dbId, note) {
  check(await db().rpc('apply_posted', { p_job: dbId, p_note: note || '' }));
  // Email the company in the background (api/notify.js). A failure here never blocks the application.
  try {
    const { data } = await db().auth.getSession();
    const token = data.session?.access_token;
    if (token) fetch('/api/notify', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` }, body: JSON.stringify({ jobId: dbId }) }).catch(() => {});
  } catch { /* ignore */ }
}

// ---------- Company accounts ----------
export async function signUpEmployer({ email, password, company, contactName, phone, city, website }) {
  const data = check(await db().auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      emailRedirectTo: `${window.location.origin}/login`,
      data: { role: 'employer', company: company.trim(), contact_name: contactName.trim(), phone, city: city.trim(), website: website.trim() },
    },
  }));
  if (data.user && data.user.identities?.length === 0) throw new Error('This email is already registered. Log in instead.');
  return { user: data.user, needsConfirm: !data.session };
}

export async function saveEmployer(id, f) {
  check(await db().from('employers').update({
    company: f.company.trim(), contact_name: f.contactName.trim(), phone: f.phone,
    city: f.city.trim() || null, website: f.website.trim() || null, about: f.about.trim() || null,
  }).eq('id', id));
}

function jobRow(f) {
  if (f.walkinDate && f.interviewMode === 'online' && !(walkinReady && onlineReady)) {
    throw new Error('Online interview is not set up yet. Ask the admin to run supabase/online-interview.sql, or choose walk-in.');
  }
  return jobFields(f);
}
const jobFields = (f) => ({
  title: f.title.trim(), city: f.city.trim(), mode: f.mode, type: f.type, category: f.category,
  min_exp: Number(f.minExp) || 0,
  salary_min: f.salaryMin ? Number(f.salaryMin) : null,
  salary_max: f.salaryMax ? Number(f.salaryMax) : null,
  openings: Number(f.openings) || 1,
  qualification: f.qualification.trim() || null,
  skills: f.skills.trim() || null,
  description: f.description.trim(),
  last_date: f.lastDate,
  ...(addressReady && { office_address: (f.officeAddress || '').trim() || null }),
  ...(walkinReady && {
    walkin_date: f.walkinDate || null,
    walkin_from: (f.walkinDate && f.walkinFrom) || null,
    walkin_to: (f.walkinDate && f.walkinTo) || null,
    walkin_venue: (f.walkinDate && f.walkinVenue.trim()) || null,
  }),
  ...(walkinReady && onlineReady && { interview_mode: f.walkinDate ? f.interviewMode || 'walkin' : null }),
});

export async function myPostedJobs(employerId) {
  const s = db();
  const [jobs, apps] = await Promise.all([
    jobsQuery((c) => s.from('posted_jobs').select(c).eq('employer_id', employerId).order('created_at', { ascending: false })),
    s.from('job_applications').select('job_id, status'),
  ].map((q) => q.then(check)));
  const count = {};
  apps.forEach((a) => { count[a.job_id] = (count[a.job_id] || 0) + 1; });
  return jobs.map((r) => ({ ...toPosted(r), applicants: count[r.id] || 0 }));
}

export async function createPostedJob(employerId, f) {
  // company: the admin may type another company's name (supabase/admin-company.sql); companies always post as themselves.
  const job = toPosted(check(await jobsQuery(() => db().from('posted_jobs').insert({ ...jobRow(f), employer_id: employerId, company: f.company?.trim() || '-' }).select(cols()).single())));
  if (job.status === 'approved') deliver(); // posted by an admin: live at once
  return job;
}
export async function updatePostedJob(dbId, f) {
  const row = f.company?.trim() ? { ...jobRow(f), company: f.company.trim() } : jobRow(f); // company: admin only
  return toPosted(check(await jobsQuery(() => db().from('posted_jobs').update(row).eq('id', dbId).select(cols()).single())));
}
export async function setPostedStatus(dbId, status, reason = null) {
  const job = toPosted(check(await jobsQuery((c) => db().from('posted_jobs').update({ status, reject_reason: reason }).eq('id', dbId).select(c).single())));
  if (job.status === 'approved') deliver(); // job alerts
  return job;
}
export const deletePostedJob = async (dbId) => check(await db().from('posted_jobs').delete().eq('id', dbId));

export async function jobApplicants(dbId) {
  return check(await db().rpc('job_applicants', { p_job: dbId })) || [];
}
export async function setApplicantStatus(dbId, studentId, status) {
  check(await db().rpc('set_applicant_status', { p_job: dbId, p_student: studentId, p_status: status }));
  if (['shortlisted', 'interview', 'selected'].includes(status)) deliver();
}

// ---------- Interview RSVP and messages to applicants (supabase/rsvp-messages.sql) ----------
// { count, me } or null when the job is hidden or the file has not been run yet.
export async function walkinGoing(dbId) {
  const { data, error } = await db().rpc('walkin_going', { p_job: dbId });
  return error ? null : data;
}
export const rsvpWalkin = async (dbId, going) => check(await db().rpc('rsvp_walkin', { p_job: dbId, p_going: going }));
export async function messageApplicants(dbId, audience, body, withLocation) {
  const n = check(await db().rpc('message_applicants', { p_job: dbId, p_audience: audience, p_body: body, p_location: withLocation }));
  deliver();
  return n;
}
export async function jobMessages(dbId) {
  const { data, error } = await db().from('job_messages').select('id, audience, body, with_location, recipients, created_at')
    .eq('job_id', dbId).order('created_at', { ascending: false }).limit(20);
  return error ? [] : data;
}

// ---------- Interview experiences and invites (supabase/experiences-invites.sql) ----------
// null = the file has not been run yet.
export async function publicExperiences({ company = '', q = '', limit = 20, offset = 0 } = {}) {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('public_experiences', { p_company: company, p_q: q, p_limit: limit, p_offset: offset });
  return error ? null : data;
}
export async function experienceCount(company) {
  if (!supabase || !company) return 0;
  const { data, error } = await supabase.rpc('experience_count', { p_company: company });
  return error ? 0 : data || 0;
}
export async function myExperiences(userId) {
  const { data, error } = await db().from('interview_experiences')
    .select('id, company, role, status, reject_reason, created_at').eq('user_id', userId).order('created_at', { ascending: false });
  return error ? [] : data;
}
export const saveExperience = async (f) => check(await db().rpc('save_experience', {
  p_company: f.company.trim(), p_role: f.role.trim(), p_city: f.city.trim(), p_month: f.month ? `${f.month}-01` : null,
  p_rounds: Number(f.rounds), p_result: f.result, p_difficulty: Number(f.difficulty), p_questions: f.questions.trim(),
  p_tips: f.tips.trim(), p_show_name: f.showName,
}));
export const deleteMyExperience = async (id) => check(await db().rpc('delete_my_experience', { p_id: id }));
export const adminExperiences = async (status) => check(await db().rpc('admin_experiences', { p_status: status })) || [];
export async function adminExperienceCount() {
  const { data, error } = await db().rpc('admin_experience_count');
  return error ? 0 : data || 0;
}
export const adminSetExperience = async (id, status, reason = null) => check(await db().rpc('admin_set_experience', { p_id: id, p_status: status, p_reason: reason }));
export const adminDeleteExperience = async (id) => check(await db().rpc('admin_delete_experience', { p_id: id }));

export async function claimReferral(code) {
  const { data, error } = await db().rpc('claim_referral', { p_code: code });
  if (error) throw error;
  return data;
}
export async function myReferrals() {
  const { data, error } = await db().rpc('my_referrals');
  return error ? null : data;
}

// Admin → Post a job → Fill with AI (api/ai-fill.js). payload: { text } and/or { image: { type, data } }.
export async function aiFillJob(payload) {
  const { data } = await db().auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error('Please log in again.');
  let r;
  try {
    r = await fetch('/api/ai-fill', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` }, body: JSON.stringify(payload) });
  } catch { throw new Error('No internet connection. Try again.'); }
  const out = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(out.error || (r.status === 404 ? 'AI fill is not on this server yet.' : 'Something went wrong. Try again.'));
  return out.fields;
}

// ---------- Companies find students (supabase/candidates.sql) ----------
export const setOpenToCompanies = async (id, on) => check(await db().from('profiles').update({ open_to_companies: on }).eq('id', id));
export async function searchCandidates({ q = '', city = '', year = '', job = null, offset = 0 }) {
  return check(await db().rpc('search_candidates', { p_q: q, p_city: city, p_year: year, p_job: job, p_limit: 20, p_offset: offset })) || [];
}
export async function inviteCandidate(jobDbId, studentId) {
  check(await db().rpc('invite_candidate', { p_job: jobDbId, p_student: studentId }));
  deliver();
}

export const adminInsights = async (days) => check(await db().rpc('admin_insights', { p_days: days }));

// ---------- Admin ----------
export const adminStats = async () => check(await db().rpc('admin_stats'));
export const adminCompanies = async () => check(await db().rpc('admin_companies')) || [];
export const setCompanyStatus = async (id, status) => check(await db().from('employers').update({ status }).eq('id', id));
export async function adminJobs(status) {
  return check(await jobsQuery((c) => {
    const q = db().from('posted_jobs').select(c).order('created_at', { ascending: false }).limit(300);
    return status ? q.eq('status', status) : q;
  })).map(toPosted);
}

// ---------- Student activity (supabase/student-activity.sql) ----------
// Notes a registration, login or app open with the device. Never throws: activity is not worth an error.
export async function logEvent(userId, kind) {
  if (!supabase || !userId) return;
  try {
    const { deviceInfo } = await import('./device');
    await supabase.from('login_events').insert({ user_id: userId, kind, ...(await deviceInfo()) });
  } catch { /* table not set up yet, or offline */ }
  // Email the admin about student registrations and logins (api/student-alert.js), in the background.
  if (kind === 'register' || kind === 'login') {
    try {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (token) fetch('/api/student-alert', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` }, body: JSON.stringify({ kind }) }).catch(() => {});
    } catch { /* ignore */ }
  }
}

export const adminStudentSummary = async () => check(await db().rpc('admin_student_summary'));
export async function adminStudents(q = '', limit = 50, offset = 0) {
  return check(await db().rpc('admin_students', { p_q: q, p_limit: limit, p_offset: offset })) || [];
}
export const adminStudentEvents = async (id) => check(await db().rpc('admin_student_events', { p_user: id })) || [];

// ---------- Admin: all applications (supabase/admin-applications.sql) ----------
export const adminApplicationSummary = async () => check(await db().rpc('admin_application_summary'));
export async function adminApplications(q = '', status = '', limit = 50, offset = 0) {
  return check(await db().rpc('admin_applications', { p_q: q, p_status: status, p_limit: limit, p_offset: offset })) || [];
}

// ---------- Student reviews of JobNexa24 (supabase/reviews.sql) ----------
// The public calls return null when reviews.sql is not installed yet, so pages simply hide the section.
export async function reviewSummary() {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('review_summary');
  return error ? null : data;
}
export async function publicReviews(limit = 20, offset = 0) {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('public_reviews', { p_limit: limit, p_offset: offset });
  return error ? null : data || [];
}
export async function myReview(userId) {
  const { data, error } = await db().from('app_reviews').select('rating, comment, hidden, updated_at').eq('user_id', userId).maybeSingle();
  return error ? null : data;
}
export async function saveReview(rating, comment) {
  check(await db().rpc('save_review', { p_rating: rating, p_comment: comment }));
}
export async function deleteMyReview() {
  check(await db().rpc('delete_my_review'));
}
export async function adminReviews(q = '', filter = '', limit = 50, offset = 0) {
  return check(await db().rpc('admin_reviews', { p_q: q, p_filter: filter, p_limit: limit, p_offset: offset })) || [];
}
export async function setReviewHidden(userId, hidden) {
  check(await db().rpc('admin_set_review_hidden', { p_user: userId, p_hidden: hidden }));
}
export async function adminDeleteReview(userId) {
  check(await db().rpc('admin_delete_review', { p_user: userId }));
}

// ---------- Notifications (supabase/notifications.sql, api/deliver.js) ----------
export async function listNotifications(userId, limit = 50) {
  return check(await db().from('notifications').select('id, kind, title, body, url, created_at, read_at')
    .eq('user_id', userId).order('created_at', { ascending: false }).limit(limit));
}
// 0 when the tables are not set up yet.
export async function unreadNotifications(userId) {
  const { count, error } = await db().from('notifications').select('id', { count: 'exact', head: true }).eq('user_id', userId).is('read_at', null);
  return error ? 0 : count || 0;
}
export const markNotificationsRead = async () => check(await db().rpc('mark_notifications_read'));

// null = the student has not set a job alert yet.
export async function getPrefs(userId) {
  return check(await db().from('notification_prefs').select('alerts_on, cities, categories, level, email_on').eq('user_id', userId).maybeSingle());
}
export async function savePrefs(userId, prefs) {
  check(await db().from('notification_prefs').upsert({ user_id: userId, ...prefs, updated_at: new Date().toISOString() }));
}
export const savePush = async (s) => check(await db().rpc('save_push', { p_endpoint: s.endpoint, p_p256dh: s.keys.p256dh, p_auth: s.keys.auth }));
export const removePush = async (endpoint) => check(await db().rpc('remove_push', { p_endpoint: endpoint }));

// Asks the server to send waiting notifications now. A failure is fine: the daily run sends them.
async function deliver() {
  try {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (token) fetch('/api/deliver', { method: 'POST', keepalive: true, headers: { authorization: `Bearer ${token}` } }).catch(() => {});
  } catch { /* ignore */ }
}

// ---------- Job reports (supabase/job-reports.sql) ----------
export async function reportJob(job, reason, details) {
  const res = await db().rpc('report_job', { p_job: job.id, p_reason: reason, p_details: details, p_title: job.title, p_company: job.company });
  if (res.error?.code === 'PGRST202') throw new Error(`Reporting is not available right now. Please email ${SUPPORT_EMAIL}.`);
  check(res);
}
// 0 when job-reports.sql has not been run yet.
export async function adminReportCount() {
  const { data, error } = await db().rpc('admin_report_count');
  return error ? 0 : data || 0;
}
export async function adminReports(open) {
  const res = await db().rpc('admin_reports', { p_open: open });
  if (res.error?.code === 'PGRST202') throw new Error('Reports are not set up yet. Run supabase/job-reports.sql in Supabase.');
  return check(res) || [];
}
export const closeReports = async (jobRef, status) => check(await db().rpc('admin_close_reports', { p_job: jobRef, p_status: status }));

// ---------- Delete my account (api/delete-account.js) ----------
export async function deleteAccount(password) {
  const { data } = await db().auth.getSession();
  if (!data.session) throw new Error('Please log in again.');
  let res;
  try {
    res = await fetch('/api/delete-account', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${data.session.access_token}` }, body: JSON.stringify({ password }) });
  } catch { throw new Error('No connection. Check your internet and try again.'); }
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Your account could not be deleted. Please try again.');
  await supabase.auth.signOut({ scope: 'local' }).catch(() => {}); // the login no longer exists on the server
}
