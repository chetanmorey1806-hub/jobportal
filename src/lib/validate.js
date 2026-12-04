export const MOBILE_RE = /^[6-9]\d{9}$/;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function checkAccount(f) {
  const e = {};
  if (f.name.trim().length < 3) e.name = 'Enter your full name.';
  if (!EMAIL_RE.test(f.email.trim())) e.email = 'Enter a valid email.';
  if (!MOBILE_RE.test(f.mobile)) e.mobile = 'Enter a valid 10-digit mobile number.';
  return e;
}

export function checkPassword(f) {
  const e = {};
  if (f.password.length < 6) e.password = 'Use at least 6 characters.';
  if (f.password !== f.confirm) e.confirm = 'Passwords do not match.';
  return e;
}

export function checkEducation(f) {
  const e = {};
  if (!f.qualification) e.qualification = 'Select your qualification.';
  if (!f.city.trim()) e.city = 'Enter your city.';
  if (!PASSING_YEARS.includes(String(f.passoutYear))) e.passoutYear = `Choose the year you passed, ${PASSING_YEARS.at(-1)} to ${PASSING_YEARS[0]}.`;
  return e;
}

// Only years already finished or finishing now: no future passing years like 2027 or 2028.
const THIS_YEAR = new Date().getFullYear();
export const PASSING_YEARS = Array.from({ length: 41 }, (_, i) => String(THIS_YEAR - i));

export const QUALIFICATIONS = ['10th pass', '12th pass', 'ITI', 'Diploma', 'B.A.', 'B.Com', 'B.Sc', 'BBA', 'BCA', 'BE / B.Tech', 'B.Pharm / D.Pharm', 'Nursing', 'B.Ed / D.Ed', 'M.Com', 'M.Sc', 'MCA', 'MBA', 'Other'];
