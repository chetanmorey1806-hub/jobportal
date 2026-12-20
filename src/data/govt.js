// Major government recruitment exams for students in Maharashtra and India.
// Every link was checked to open on 4 Dec 2026 (rrbmumbai.gov.in, agnipathvayu.cdac.in and employmentnews.gov.in did not).
// Only facts that stay the same every year: who conducts it, minimum education, usual age, stages, official site.
// Dates, vacancies and exact age limits change with each notification, so the page always sends students to the official site.
//
// need: minimum education. '10th' | '12th' | 'iti' (ITI or Diploma) | 'graduate' | 'teacher' (D.Ed or B.Ed)
// stages: keys translated in data/words.js (stage.*)

export const GROUPS = ['maharashtra', 'central', 'bank', 'railway', 'defence', 'teaching'];

export const EXAMS = [
  // ---------- Maharashtra ----------
  {
    id: 'mpsc-rajyaseva', group: 'maharashtra', name: 'MPSC Rajyaseva', body: 'Maharashtra Public Service Commission', need: 'graduate', age: '19–38',
    posts: { en: 'Deputy Collector, DySP, Tehsildar and other Group A and B officers', mr: 'उपजिल्हाधिकारी, पोलीस उपअधीक्षक, तहसीलदार आणि इतर गट अ व ब अधिकारी' },
    stages: ['prelims', 'mains', 'interview'], site: 'https://mpsc.gov.in',
  },
  {
    id: 'mpsc-group-b', group: 'maharashtra', name: 'MPSC Group B (Combined)', body: 'Maharashtra Public Service Commission', need: 'graduate', age: '19–38',
    posts: { en: 'PSI, State Tax Inspector, Assistant Section Officer', mr: 'पोलीस उपनिरीक्षक (PSI), राज्य कर निरीक्षक, सहायक कक्ष अधिकारी' },
    stages: ['prelims', 'mains', 'physical'], site: 'https://mpsc.gov.in',
  },
  {
    id: 'mpsc-group-c', group: 'maharashtra', name: 'MPSC Group C (Combined)', body: 'Maharashtra Public Service Commission', need: 'graduate', age: '19–38',
    posts: { en: 'Clerk-Typist, Tax Assistant, Excise Sub-Inspector', mr: 'लिपिक-टंकलेखक, कर सहायक, दुय्यम निरीक्षक (उत्पादन शुल्क)' },
    stages: ['prelims', 'mains', 'skill'], site: 'https://mpsc.gov.in',
  },
  {
    id: 'mh-police', group: 'maharashtra', name: 'Maharashtra Police Bharti', body: 'Maharashtra Police', need: '12th', age: '18–28',
    posts: { en: 'Police Constable, Driver Constable, SRPF Constable', mr: 'पोलीस शिपाई, चालक पोलीस शिपाई, SRPF शिपाई' },
    stages: ['physical', 'written'], site: 'https://mahapolice.gov.in',
  },
  {
    id: 'talathi', group: 'maharashtra', name: 'Talathi Bharti', body: 'Revenue Department, Maharashtra', need: 'graduate', age: '18–38',
    posts: { en: 'Talathi (village revenue officer)', mr: 'तलाठी (गाव महसूल अधिकारी)' },
    stages: ['computer', 'documents'], site: 'https://mahabhumi.gov.in',
  },

  // ---------- Central government ----------
  {
    id: 'upsc-cse', group: 'central', name: 'UPSC Civil Services (IAS, IPS)', body: 'Union Public Service Commission', need: 'graduate', age: '21–32',
    posts: { en: 'IAS, IPS, IFS, IRS and other central services', mr: 'IAS, IPS, IFS, IRS आणि इतर केंद्रीय सेवा' },
    stages: ['prelims', 'mains', 'interview'], site: 'https://upsc.gov.in',
  },
  {
    id: 'ssc-cgl', group: 'central', name: 'SSC CGL', body: 'Staff Selection Commission', need: 'graduate', age: '18–32',
    posts: { en: 'Income Tax Inspector, Assistant, Auditor and other Group B and C posts', mr: 'आयकर निरीक्षक, सहायक, लेखापरीक्षक आणि इतर गट ब व क पदे' },
    stages: ['computer', 'mains'], site: 'https://ssc.gov.in',
  },
  {
    id: 'ssc-chsl', group: 'central', name: 'SSC CHSL', body: 'Staff Selection Commission', need: '12th', age: '18–27',
    posts: { en: 'Lower Division Clerk, Data Entry Operator, Postal Assistant', mr: 'कनिष्ठ लिपिक, डेटा एंट्री ऑपरेटर, पोस्टल असिस्टंट' },
    stages: ['computer', 'mains', 'skill'], site: 'https://ssc.gov.in',
  },
  {
    id: 'ssc-mts', group: 'central', name: 'SSC MTS and Havaldar', body: 'Staff Selection Commission', need: '10th', age: '18–27',
    posts: { en: 'Multi-Tasking Staff and Havaldar in central offices', mr: 'केंद्रीय कार्यालयांत मल्टी-टास्किंग स्टाफ आणि हवालदार' },
    stages: ['computer', 'physical'], site: 'https://ssc.gov.in',
  },
  {
    id: 'ssc-gd', group: 'central', name: 'SSC GD Constable', body: 'Staff Selection Commission', need: '10th', age: '18–23',
    posts: { en: 'Constable in BSF, CRPF, CISF, ITBP, SSB, Assam Rifles', mr: 'BSF, CRPF, CISF, ITBP, SSB, आसाम रायफल्स मध्ये शिपाई' },
    stages: ['computer', 'physical', 'medical'], site: 'https://ssc.gov.in',
  },
  {
    id: 'post-gds', group: 'central', name: 'India Post GDS', body: 'Department of Posts', need: '10th', age: '18–40',
    posts: { en: 'Gramin Dak Sevak, Branch Postmaster', mr: 'ग्रामीण डाक सेवक, शाखा पोस्टमास्तर' },
    stages: ['merit', 'documents'], site: 'https://indiapostgdsonline.gov.in',
  },

  // ---------- Banks ----------
  {
    id: 'ibps-po', group: 'bank', name: 'IBPS PO', body: 'Institute of Banking Personnel Selection', need: 'graduate', age: '20–30',
    posts: { en: 'Probationary Officer in public sector banks', mr: 'सरकारी बँकांमध्ये प्रोबेशनरी ऑफिसर' },
    stages: ['prelims', 'mains', 'interview'], site: 'https://www.ibps.in',
  },
  {
    id: 'ibps-clerk', group: 'bank', name: 'IBPS Clerk', body: 'Institute of Banking Personnel Selection', need: 'graduate', age: '20–28',
    posts: { en: 'Clerk (customer service associate) in public sector banks', mr: 'सरकारी बँकांमध्ये लिपिक' },
    stages: ['prelims', 'mains', 'language'], site: 'https://www.ibps.in',
  },
  {
    id: 'sbi-po', group: 'bank', name: 'SBI PO', body: 'State Bank of India', need: 'graduate', age: '21–30',
    posts: { en: 'Probationary Officer, State Bank of India', mr: 'स्टेट बँक ऑफ इंडिया मध्ये प्रोबेशनरी ऑफिसर' },
    stages: ['prelims', 'mains', 'interview'], site: 'https://sbi.bank.in/web/careers',
  },
  {
    id: 'sbi-clerk', group: 'bank', name: 'SBI Clerk (Junior Associate)', body: 'State Bank of India', need: 'graduate', age: '20–28',
    posts: { en: 'Junior Associate (customer support and sales)', mr: 'ज्युनियर असोसिएट (ग्राहक सेवा आणि विक्री)' },
    stages: ['prelims', 'mains', 'language'], site: 'https://sbi.bank.in/web/careers',
  },
  {
    id: 'rbi-assistant', group: 'bank', name: 'RBI Assistant', body: 'Reserve Bank of India', need: 'graduate', age: '20–28',
    posts: { en: 'Assistant in Reserve Bank of India offices', mr: 'रिझर्व्ह बँक कार्यालयांत सहायक' },
    stages: ['prelims', 'mains', 'language'], site: 'https://www.rbi.org.in',
  },

  // ---------- Railways ----------
  {
    id: 'rrb-ntpc-grad', group: 'railway', name: 'RRB NTPC (Graduate)', body: 'Railway Recruitment Board', need: 'graduate', age: '18–36',
    posts: { en: 'Station Master, Goods Train Manager, Senior Clerk', mr: 'स्टेशन मास्तर, गुड्स ट्रेन मॅनेजर, वरिष्ठ लिपिक' },
    stages: ['computer', 'mains', 'skill', 'medical'], site: 'https://www.rrbapply.gov.in',
  },
  {
    id: 'rrb-ntpc-12', group: 'railway', name: 'RRB NTPC (12th)', body: 'Railway Recruitment Board', need: '12th', age: '18–33',
    posts: { en: 'Ticket Clerk, Accounts Clerk, Junior Clerk-Typist', mr: 'तिकीट लिपिक, लेखा लिपिक, कनिष्ठ लिपिक-टंकलेखक' },
    stages: ['computer', 'mains', 'skill', 'medical'], site: 'https://www.rrbapply.gov.in',
  },
  {
    id: 'rrb-group-d', group: 'railway', name: 'RRB Group D', body: 'Railway Recruitment Board', need: '10th', age: '18–36',
    posts: { en: 'Track Maintainer, Helper, Pointsman', mr: 'ट्रॅक मेंटेनर, हेल्पर, पॉइंट्समन' },
    stages: ['computer', 'physical', 'medical'], site: 'https://www.rrbapply.gov.in',
  },
  {
    id: 'rrb-alp', group: 'railway', name: 'RRB ALP (Loco Pilot)', body: 'Railway Recruitment Board', need: 'iti', age: '18–30',
    posts: { en: 'Assistant Loco Pilot', mr: 'सहायक लोको पायलट' },
    stages: ['computer', 'mains', 'aptitude', 'medical'], site: 'https://www.rrbapply.gov.in',
  },

  // ---------- Defence ----------
  {
    id: 'agniveer-army', group: 'defence', name: 'Agniveer (Army)', body: 'Indian Army', need: '10th', age: '17.5–21',
    posts: { en: 'Agniveer General Duty, Clerk, Tradesman, Technical', mr: 'अग्निवीर जनरल ड्युटी, लिपिक, ट्रेड्समन, टेक्निकल' },
    stages: ['computer', 'physical', 'medical'], site: 'https://joinindianarmy.nic.in',
  },
  {
    id: 'agniveer-vayu', group: 'defence', name: 'Agniveer Vayu (Air Force)', body: 'Indian Air Force', need: '12th', age: '17.5–21',
    posts: { en: 'Agniveer Vayu', mr: 'अग्निवीर वायू' },
    stages: ['computer', 'physical', 'medical'], site: 'https://iafrecruitment.edcil.co.in',
  },
  {
    id: 'nda', group: 'defence', name: 'NDA', body: 'Union Public Service Commission', need: '12th', age: '16.5–19.5',
    posts: { en: 'Officer training for Army, Navy and Air Force', mr: 'सैन्य, नौदल आणि हवाई दलात अधिकारी प्रशिक्षण' },
    stages: ['written', 'ssb', 'medical'], site: 'https://upsc.gov.in',
  },

  // ---------- Teaching ----------
  {
    id: 'ctet', group: 'teaching', name: 'CTET', body: 'CBSE', need: 'teacher', age: null,
    posts: { en: 'Teacher eligibility for central schools (Class 1 to 8)', mr: 'केंद्रीय शाळांमध्ये शिक्षक पात्रता (इयत्ता १ ते ८)' },
    stages: ['written'], site: 'https://ctet.nic.in',
  },
  {
    id: 'maha-tet', group: 'teaching', name: 'MAHA TET', body: 'Maharashtra State Council of Examination', need: 'teacher', age: null,
    posts: { en: 'Teacher eligibility for Maharashtra schools (Class 1 to 8)', mr: 'महाराष्ट्रातील शाळांसाठी शिक्षक पात्रता (इयत्ता १ ते ८)' },
    stages: ['written'], site: 'https://mahatet.in',
  },
];

// Which exams a student can sit for, by their highest education.
export const LEVELS = ['10th', '12th', 'iti', 'graduate', 'teacher'];
const CAN_SIT = {
  '10th': ['10th'],
  '12th': ['10th', '12th'],
  iti: ['10th', 'iti'],
  graduate: ['10th', '12th', 'graduate'],
  teacher: ['10th', '12th', 'graduate', 'teacher'],
};
export const eligible = (exam, level) => !level || CAN_SIT[level].includes(exam.need);

// Profile qualification (lib/validate.js QUALIFICATIONS) → level
export function levelFor(qualification = '') {
  if (qualification === '10th pass') return '10th';
  if (qualification === '12th pass') return '12th';
  if (qualification === 'ITI' || qualification === 'Diploma') return 'iti';
  if (qualification === 'B.Ed / D.Ed') return 'teacher';
  if (!qualification || qualification === 'Other') return '';
  return 'graduate';
}

// Where to see every new notification in one place.
export const NOTICE_SITES = [
  { name: 'Staff Selection Commission', site: 'https://ssc.gov.in', about: { en: 'Notices for all SSC central government exams', mr: 'सर्व SSC केंद्र सरकारी परीक्षांच्या सूचना' } },
  { name: 'National Career Service', site: 'https://www.ncs.gov.in', about: { en: 'Government job portal for all job seekers', mr: 'सर्व नोकरी शोधणाऱ्यांसाठी सरकारी नोकरी पोर्टल' } },
  { name: 'MPSC', site: 'https://mpsc.gov.in', about: { en: 'All Maharashtra state exam notices', mr: 'महाराष्ट्र राज्य परीक्षांच्या सर्व सूचना' } },
];
