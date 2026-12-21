// "What should I learn for this job?": skills a job asks for, compared with the student's own skills.
// Each known skill has a pattern and, when we have one, the Prepare topic that teaches it.

const KNOWN = [
  ['Excel', /\b(ms[- ]?)?excel\b|spreadsheet/i, 'data'],
  ['MS Office', /\bms[- ]?office\b|microsoft office|\bms word\b/i, 'data'],
  ['Power BI', /power ?bi\b/i, 'data'],
  ['Data analysis', /data analy(sis|tics)/i, 'data'],
  ['SQL', /\b(my|postgre|ms ?)?sql\b/i, 'sql'],
  ['Python', /\bpython\b/i, 'python'],
  ['Machine learning', /machine learning|\bml\b|deep learning/i, 'python'],
  ['Java', /\bjava\b(?![\s-]*script)/i, 'java'],
  ['JavaScript', /\bjavascript\b|\bjs\b|typescript/i, 'web'],
  ['React', /\breact(\.?js)?\b/i, 'web'],
  ['HTML', /\bhtml5?\b/i, 'web'],
  ['CSS', /\bcss3?\b|tailwind|bootstrap/i, 'web'],
  ['Node.js', /\bnode(\.?js)?\b|express\.?js/i, 'web'],
  ['PHP', /\bphp\b|laravel/i, 'web'],
  ['C / C++', /(^|[^a-z])c\+\+|\bc programming\b/i, null],
  ['Git', /\bgit(hub|lab)?\b/i, null],
  ['Linux', /\blinux\b|\bunix\b/i, null],
  ['Cloud (AWS / Azure)', /\baws\b|\bazure\b|google cloud|\bgcp\b/i, null],
  ['Testing', /\btesting\b|selenium|\bqa\b/i, null],
  ['Figma / UI design', /figma|ui\/ux|ux design/i, null],
  ['AutoCAD', /autocad/i, null],
  ['Tally', /\btally\b/i, 'accounts'],
  ['GST', /\bgst\b/i, 'accounts'],
  ['Accounting', /\baccount(ing|ancy)\b|book ?keeping/i, 'accounts'],
  ['Sales', /\bsales\b|business development|\bbde?\b/i, 'sales'],
  ['Customer service', /customer (service|support|care)|\bbpo\b|call cent(er|re)/i, 'support'],
  ['Digital marketing', /digital marketing|\bseo\b|social media|google ads/i, 'marketing'],
  ['Communication', /communication/i, 'hr'],
  ['English speaking', /\b(fluent|spoken|good) english\b|english (communication|speaking)/i, 'support'],
  ['Aptitude and reasoning', /aptitude|reasoning|problem[- ]solving/i, 'aptitude'],
  ['Typing', /\btyping\b|data entry/i, null],
];

const words = (s = '') => s.toLowerCase().split(/[,;/|\n]+/).map((w) => w.trim()).filter((w) => w.length >= 2);

// Skills the job asks for: the company's own list first, then known skills found in the title and description.
export function jobSkills(job, text = '') {
  const own = words(job.skills).map((w) => {
    const known = KNOWN.find(([, re]) => re.test(w));
    return { name: known ? known[0] : w.replace(/\b\w/g, (c) => c.toUpperCase()), topic: known?.[2] || null, re: known?.[1] };
  });
  const hay = `${job.title || ''} ${job.skills || ''} ${text}`;
  const found = KNOWN.filter(([, re]) => re.test(hay)).map(([name, re, topic]) => ({ name, topic, re }));
  const seen = new Set();
  return [...own, ...found].filter((s) => !seen.has(s.name.toLowerCase()) && seen.add(s.name.toLowerCase())).slice(0, 12);
}

// { have, missing } for a student; null when the student has not listed any skills yet.
export function skillGap(job, text, user) {
  const mine = words(user?.skills);
  if (!mine.length) return null;
  const all = jobSkills(job, text);
  const has = (s) => mine.some((m) => m === s.name.toLowerCase() || (s.re && s.re.test(m)) || m.includes(s.name.toLowerCase()));
  return { have: all.filter(has), missing: all.filter((s) => !has(s)) };
}

export const learnLink = (name) => `https://www.youtube.com/results?search_query=${encodeURIComponent(`${name} for beginners in Hindi`)}`;
