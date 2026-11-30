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
  if (!/^(19|20)\d{2}$/.test(f.passoutYear)) e.passoutYear = 'Enter a year, for example 2026.';
  return e;
}

export const QUALIFICATIONS = ['10th pass', '12th pass', 'ITI', 'Diploma', 'B.A.', 'B.Com', 'B.Sc', 'BBA', 'BCA', 'BE / B.Tech', 'B.Pharm / D.Pharm', 'Nursing', 'B.Ed / D.Ed', 'M.Com', 'M.Sc', 'MCA', 'MBA', 'Other'];
