// Monthly salary in rupees for the Jobs page salary filter.
// Company jobs on JobNexa24 store numbers a month; live jobs only have text such as "INR 300,000 – 500,000 (YEAR)".
// Returns { min, max } or null when the salary is missing or not in rupees.

const PER_YEAR = /\b(year|yearly|annum|annual|p\.?a\.?|lpa|yr)\b/i;
const PER_HOUR = /\b(hour|hourly|hr)\b/i;
const PER_WEEK = /\b(week|weekly)\b/i;

export function monthlyRupees(job) {
  if (job.salaryMin || job.salaryMax) {
    const min = Number(job.salaryMin) || Number(job.salaryMax);
    const max = Number(job.salaryMax) || min;
    return { min, max };
  }
  const text = job.salary || '';
  if (!/(₹|\binr\b|\brs\.?)/i.test(text)) return null;
  if (PER_HOUR.test(text)) return null;
  const lakh = /\blpa\b|lakh/i.test(text);
  const nums = [...text.matchAll(/\d[\d,]*(\.\d+)?/g)].map((m) => Number(m[0].replace(/,/g, ''))).filter((n) => n > 0);
  if (!nums.length) return null;
  const scale = (n) => {
    let v = lakh && n < 1000 ? n * 100000 : n;
    if (PER_YEAR.test(text) || lakh) v /= 12;
    else if (PER_WEEK.test(text)) v *= 4.33;
    return Math.round(v);
  };
  const [min, max = min] = nums.slice(0, 2).map(scale);
  return { min, max };
}

export const SALARY_OPTIONS = [
  ['shown', 'Salary shown'],
  ['10000', '₹10,000+ a month'],
  ['20000', '₹20,000+ a month'],
  ['30000', '₹30,000+ a month'],
  ['50000', '₹50,000+ a month'],
];

// `value` is one of SALARY_OPTIONS (or empty for no filter).
export function matchesSalary(job, value) {
  if (!value) return true;
  if (value === 'shown') return Boolean(job.salary);
  const pay = monthlyRupees(job);
  return Boolean(pay) && pay.max >= Number(value);
}
