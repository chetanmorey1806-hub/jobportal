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
  if (!PASSING_YEARS.includes(String(f.passoutYear))) e.passoutYear = `Choose the year you passed, or "${PURSUING}" if you are still studying.`;
  return e;
}

// "Pursuing" for students still studying, then years already finished or finishing now (no 2027 or 2028).
export const PURSUING = 'Pursuing';
const THIS_YEAR = new Date().getFullYear();
export const PASSING_YEARS = [PURSUING, ...Array.from({ length: 41 }, (_, i) => String(THIS_YEAR - i))];

// "passed 2024" or "pursuing", for cards that show a student's education.
export const passText = (y) => (!y ? '' : y === PURSUING ? 'pursuing' : `passed ${y}`);

export const QUALIFICATIONS = ['10th pass', '12th pass', 'ITI', 'Diploma', 'B.A.', 'B.Com', 'B.Sc', 'BBA', 'BCA', 'BE / B.Tech', 'B.Pharm / D.Pharm', 'Nursing', 'B.Ed / D.Ed', 'M.Com', 'M.Sc', 'MCA', 'MBA', 'Other'];
