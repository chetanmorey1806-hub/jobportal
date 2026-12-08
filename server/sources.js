// Real vacancies from public job APIs. No keys needed.
// - Greenhouse and Lever: official career boards of each company.
// - Himalayas: remote jobs. Terms: credit Himalayas, keep applicationLink unchanged, drop expired jobs.
import { createHash } from 'node:crypto';

export const GREENHOUSE = {
  groww: 'Groww', razorpaysoftwareprivatelimited: 'Razorpay', druva: 'Druva', mongodb: 'MongoDB', databricks: 'Databricks',
  rubrik: 'Rubrik', coinbase: 'Coinbase', stripe: 'Stripe', okta: 'Okta', gitlab: 'GitLab', twilio: 'Twilio', zscaler: 'Zscaler',
  inmobi: 'InMobi', truecaller: 'Truecaller', airbnb: 'Airbnb', elastic: 'Elastic', hackerrank: 'HackerRank', fivetran: 'Fivetran',
  pubmatic: 'PubMatic', sumologic: 'Sumo Logic', toast: 'Toast', samsara: 'Samsara',
};
export const LEVER = {
  cred: 'CRED', meesho: 'Meesho', paytm: 'Paytm', mindtickle: 'Mindtickle', zeta: 'Zeta', hevodata: 'Hevo Data',
  coupa: 'Coupa', nium: 'Nium', jumpcloud: 'JumpCloud', saviynt: 'Saviynt', netomi: 'Netomi', '100ms': '100ms',
};
const HIMALAYAS = [
  ['country=India&exclude_worldwide=true&seniority=Entry-level&sort=recent', 4],
  ['country=India&exclude_worldwide=true&employment_type=Intern&sort=recent', 2],
  ['country=India&exclude_worldwide=true&sort=recent', 4],
];

const CITIES = ['Pune', 'Mumbai', 'Bengaluru', 'Hyderabad', 'Chennai', 'Gurugram', 'Noida', 'Delhi', 'Nagpur', 'Nashik', 'Kolkata', 'Ahmedabad', 'Jaipur', 'Kochi', 'Indore', 'Coimbatore', 'Chandigarh', 'Lucknow', 'Thane', 'Bhubaneswar'];
const fixCity = (s) => s.replace(/bangalore/gi, 'Bengaluru').replace(/gurgaon/gi, 'Gurugram');
const isIndia = (s) => /\bindia\b/i.test(s) || CITIES.some((c) => new RegExp(`\\b${c}\\b`, 'i').test(fixCity(s)));

const CATEGORIES = [
  ['Design', /\b(designer|ux|ui|graphic|creative)\b/i],
  ['HR', /\b(hr|recruit\w*|talent|people|human resources)\b/i],
  ['Accounts & Finance', /\b(account(s|ing|ant)|financ\w*|audit\w*|tax|payroll|treasury|credit|compliance|risk)\b/i],
  ['Customer Support', /\b(support|customer (service|success|experience)|technical account|helpdesk)\b/i],
  ['Marketing', /\b(marketing|seo|content|brand|social media|communications|growth|copywriter)\b/i],
  ['Data & Analytics', /\b(data|analyst|analytics|machine learning|ml|ai|scientist)\b/i],
  ['IT & Software', /\b(engineer\w*|developer|software|devops|sre|qa|test(er|ing)?|security|architect|cloud|full ?stack|front ?end|back ?end|sde\w*|programmer|it)\b/i],
  ['Sales', /\b(sales|business development|account (executive|manager)|bdr|sdr|partner\w*)\b/i],
  ['Product', /\b(product|program|project)\b/i],
  ['Operations', /\b(operations?|supply|logistics|admin\w*|office|procurement|legal|city|cluster|field)\b/i],
];
const categoryOf = (title, dept = '') =>
  (CATEGORIES.find(([, re]) => re.test(title)) || CATEGORIES.find(([, re]) => re.test(dept)) || ['Other'])[0];

const ENTRY = /\b(intern(ship)?|trainee|fresher|graduate|apprentice|junior|entry[- ]level|campus)\b/i;
const minExperience = (text, entry) => {
  const range = text.match(/\b(\d+(?:\.\d+)?)\s*(?:-|–|to)\s*(\d+(?:\.\d+)?)\s*(?:years?|yrs?)\b/i);
  const minimum = text.match(/\b(?:at least|minimum of|min(?:imum)?\.?)\s*(\d+(?:\.\d+)?)\s*\+?\s*(?:years?|yrs?)\b/i);
  const plus = text.match(/\b(\d+(?:\.\d+)?)\s*\+\s*(?:years?|yrs?)\b/i);
  const stated = text.match(/\b(\d+(?:\.\d+)?)\s*(?:years?|yrs?)\s+(?:of\s+)?(?:relevant\s+)?experience\b/i);
  const value = range?.[1] || minimum?.[1] || plus?.[1] || stated?.[1];
  return value ? Number(value) : entry ? 0 : null;
};
const typeOf = (raw = '', title = '') => {
  const s = `${raw} ${title}`;
  if (/\bintern(ship)?\b/i.test(s)) return 'Internship';
  if (/part[- ]?time/i.test(raw)) return 'Part-time';
  if (/contract|temporary|fixed[- ]term|third party/i.test(raw)) return 'Contract';
  if (/full[- ]?time|permanent|regular/i.test(raw)) return 'Full-time';
  return '';
};

const CODES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—', bull: '•', hellip: '…' };
const decode = (s) => s
  .replace(/&#(x?)([0-9a-f]+);/gi, (m, x, n) => { const c = parseInt(n, x ? 16 : 10); return c > 0 && c <= 0x10ffff ? String.fromCodePoint(c) : ''; })
  .replace(/&(\w+);/g, (m, n) => CODES[n] ?? m);

// Turn third-party HTML into plain blocks, so the browser never renders outside markup.
export function toBlocks(html) {
  const marked = html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, '')
    .replace(/<h[1-6][^>]*>/gi, '\n\u0001').replace(/<li[^>]*>/gi, '\n\u0002')
    .replace(/<\/(h[1-6]|li|p|div|ul|ol|tr)>|<br\s*\/?>|<(p|div)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, '');
  return decode(decode(marked)).split('\n').map((l) => l.replace(/[ \t ]+/g, ' ').trim())
    .filter((l) => l.replace(/[\u0001\u0002\s]/g, ''))
    .map((l) => (l[0] === '\u0001' ? { t: 'h', text: l.slice(1).trim() }
      : l[0] === '\u0002' || /^[•·▪]/.test(l) ? { t: 'li', text: l.replace(/^[\u0002•·▪\s]+/, '') }
        : { t: 'p', text: l }));
}

async function getJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(25000), headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

const https = (u) => (/^https:\/\//.test(u || '') ? u : null);
const iso = (v) => { const d = new Date(v); return Number.isNaN(+d) ? null : d.toISOString(); };

async function greenhouse(board, company) {
  const { jobs } = await getJson(`https://boards-api.greenhouse.io/v1/boards/${board}/jobs`);
  return jobs.filter((j) => isIndia(j.location?.name || '')).map((j) => ({
    id: `gh-${board}-${j.id}`, company, title: j.title.trim(), place: fixCity(j.location.name),
    mode: /remote/i.test(j.location.name) ? 'Remote' : /hybrid/i.test(j.location.name) ? 'Hybrid' : '',
    type: typeOf('', j.title), entry: ENTRY.test(j.title), minExp: minExperience(j.title, ENTRY.test(j.title)), category: categoryOf(j.title),
    postedAt: iso(j.first_published || j.updated_at), applyUrl: https(j.absolute_url), source: `${company} careers`,
    _detail: `https://boards-api.greenhouse.io/v1/boards/${board}/jobs/${j.id}`,
  }));
}

async function lever(site, company) {
  const jobs = await getJson(`https://api.lever.co/v0/postings/${site}?mode=json`);
  return jobs.filter((j) => j.country === 'IN' || isIndia(j.categories?.location || '')).map((j) => {
    const c = j.categories || {};
    const entry = ENTRY.test(j.text);
    const description = [j.description, ...(j.lists || []).map((l) => `${l.text} ${l.content}`), j.additional].filter(Boolean).join(' ');
    return {
      id: `lv-${site}-${j.id}`, company, title: j.text.trim(), place: fixCity(c.location || 'India'),
      mode: { remote: 'Remote', hybrid: 'Hybrid', onsite: 'On-site', 'on-site': 'On-site' }[j.workplaceType] || '',
      type: typeOf(c.commitment, j.text), entry, minExp: minExperience(`${j.text} ${description}`, entry), category: categoryOf(j.text, `${c.department || ''} ${c.team || ''}`),
      postedAt: iso(j.createdAt), applyUrl: https(j.hostedUrl), source: `${company} careers`,
      _html: [j.description, ...(j.lists || []).map((l) => `<h3>${l.text}</h3>${l.content}`), j.additional].filter(Boolean).join('\n'),
    };
  });
}

async function himalayas() {
  const seen = new Map();
  for (const [query, pages] of HIMALAYAS) {
    for (let page = 1; page <= pages; page += 1) {
      const { jobs } = await getJson(`https://himalayas.app/jobs/api/search?${query}&page=${page}`);
      if (!jobs.length) break;
      for (const j of jobs) {
        const salary = j.minSalary && j.currency
          ? `${j.currency} ${Number(j.minSalary).toLocaleString('en-IN')}${j.maxSalary ? ` – ${Number(j.maxSalary).toLocaleString('en-IN')}` : ''}${j.salaryPeriod ? ` (${j.salaryPeriod})` : ''}` : '';
        const entry = ENTRY.test(j.title) || (j.seniority || []).includes('Entry-level');
        seen.set(j.guid, {
          id: `hm-${createHash('sha256').update(j.guid).digest('hex').slice(0, 16)}`,
          company: j.companyName, title: j.title.trim(), place: 'Remote, India', mode: 'Remote', salary,
          type: typeOf(j.employmentType, j.title), entry, minExp: minExperience(`${j.title} ${j.description || ''} ${j.excerpt || ''}`, entry),
          category: categoryOf(j.title, (j.parentCategories || []).join(' ')),
          postedAt: iso(j.pubDate * 1000), expiresAt: j.expiryDate ? iso(j.expiryDate * 1000) : null,
          applyUrl: https(j.applicationLink), source: 'Himalayas', sourceUrl: 'https://himalayas.app', _html: j.description || j.excerpt || '',
        });
      }
    }
  }
  return [...seen.values()];
}

const SOURCES = [
  ...Object.entries(GREENHOUSE).map(([k, n]) => [`gh:${k}`, () => greenhouse(k, n)]),
  ...Object.entries(LEVER).map(([k, n]) => [`lv:${k}`, () => lever(k, n)]),
  ['himalayas', himalayas],
];

const TTL = 60 * 60 * 1000;
const RETRY = 5 * 60 * 1000;
const bySource = new Map(); // a failed source keeps its previous jobs
let byId = new Map();
let nextRefresh = 0;
let updatedAt = null;
let running = null;

async function refresh() {
  let ok = 0;
  const queue = [...SOURCES];
  const worker = async () => {
    for (let s = queue.shift(); s; s = queue.shift()) {
      try { bySource.set(s[0], await s[1]()); ok += 1; } catch (e) { console.warn(`[jobs] ${s[0]}: ${e.message}`); }
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  const list = [...bySource.values()].flat().filter((j) => j.applyUrl);
  byId = new Map(list.map((j) => [j.id, j]));
  if (ok) updatedAt = new Date().toISOString();
  nextRefresh = Date.now() + (ok === SOURCES.length ? TTL : RETRY);
  console.log(`[jobs] ${byId.size} live jobs, ${ok}/${SOURCES.length} sources ok`);
}

async function ensure() {
  if (Date.now() > nextRefresh && !running) running = refresh().finally(() => { running = null; });
  if (!byId.size && running) await running; // later refreshes happen in the background
}

const open = (j) => !j.expiresAt || new Date(j.expiresAt) > new Date();
const publicFields = ({ _html, _detail, ...rest }) => ({ ...rest, real: true });

export async function listJobs() {
  await ensure();
  const jobs = [...byId.values()].filter(open).map(publicFields)
    .sort((a, b) => (b.postedAt || '').localeCompare(a.postedAt || ''));
  return { jobs, updatedAt };
}

export async function getJob(id) {
  await ensure();
  const job = byId.get(id);
  if (!job || !open(job)) return null;
  if (job._html === undefined) {
    const d = await getJson(job._detail);
    job._html = decode(d.content || '');
  }
  return { ...publicFields(job), blocks: toBlocks(job._html) };
}
