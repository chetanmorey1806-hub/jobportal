// SAMPLE DATA. Companies are fictional. Replace `jobs` with an API call when a backend is ready.
import { addDays, dayNumber, startOfDay, toKey } from '../lib/dates';

// title | company | city | mode | type | category | minExp | salaryMin | salaryMax (per month) | openings | posted days ago | skills | qualification
const rows = `
React Developer|Nimbaraa Softworks|Pune|Hybrid|Full-time|IT & Software|0|25000|40000|6|0|React, JavaScript, HTML, CSS, Git|BE / B.Tech / MCA / BCA
Java Developer Trainee|Codevruksha Labs|Pune|On-site|Full-time|IT & Software|0|20000|30000|12|1|Java, Spring Boot, SQL, OOP|BE / B.Tech / MCA
Customer Support Executive|Sahayak Connect|Nagpur|On-site|Full-time|Customer Support|0|15000|22000|25|0|Communication, Hindi, English, MS Excel|Any graduate / 12th pass
Data Entry Operator|Lekhani Data Services|Nashik|On-site|Full-time|Office & Admin|0|12000|17000|10|2|Typing 30 wpm, MS Excel, MS Word|12th pass / Any graduate
Digital Marketing Intern|Pracharak Media|Mumbai|Hybrid|Internship|Marketing|0|8000|15000|4|1|SEO, Canva, Social media, Content writing|Any graduate or final-year student
Mechanical Trainee Engineer|Lohagad Auto Parts|Pune|On-site|Full-time|Engineering|0|16000|22000|15|3|AutoCAD, GD&T, Quality control|Diploma / BE Mechanical
Accounts Assistant|Hishob Associates|Chhatrapati Sambhajinagar|On-site|Full-time|Accounts & Finance|0|14000|20000|5|4|Tally, GST, MS Excel|B.Com / M.Com
Python Developer Intern|Ganakyantra AI|Remote|Remote|Internship|IT & Software|0|10000|18000|8|0|Python, Pandas, SQL, Git|BE / B.Sc / MCA students
Field Sales Executive|Annapurna Retail|Kolhapur|On-site|Full-time|Sales|0|16000|28000|20|2|Sales, Negotiation, Two-wheeler licence|12th pass / Any graduate
HR Recruiter (Fresher)|Manushya Talent|Mumbai|Hybrid|Full-time|HR|0|18000|25000|6|1|Recruitment, Communication, MS Excel|MBA HR / Any graduate
Staff Nurse|Sanjeevan Multispeciality|Nagpur|On-site|Full-time|Healthcare|1|20000|30000|18|5|Patient care, ICU, First aid|GNM / B.Sc Nursing
UI/UX Designer|Rangaresha Studio|Pune|Remote|Full-time|Design|1|28000|45000|2|2|Figma, Wireframing, Design systems|Any graduate with portfolio
Software Tester|Codevruksha Labs|Mumbai|Hybrid|Full-time|IT & Software|0|22000|32000|7|3|Manual testing, Selenium, JIRA, SQL|BE / B.Sc IT / MCA
Delivery Associate (Evening)|Tvarit Logistics|Pune|On-site|Part-time|Logistics|0|9000|15000|40|0|Two-wheeler licence, Android phone|10th pass
Office Assistant|Shree Samarth Enterprises|Solapur|On-site|Full-time|Office & Admin|0|11000|15000|3|6|MS Office, Filing, Marathi|12th pass
Electrical Technician|Urjastambh Power|Nashik|On-site|Full-time|Engineering|1|17000|24000|9|3|Wiring, PLC basics, Maintenance|ITI / Diploma Electrical
Business Development Associate|Vistaar Edutech|Mumbai|On-site|Full-time|Sales|0|25000|38000|14|1|Sales, English, CRM|Any graduate
Content Writer (Marathi)|Aksharnama Publishing|Remote|Remote|Part-time|Marketing|0|10000|18000|5|4|Marathi writing, Research, SEO|Any graduate
Banking Operations Trainee|Vishwasnidhi Finance|Thane|On-site|Full-time|Accounts & Finance|0|18000|24000|16|2|KYC, MS Excel, Communication|B.Com / BBA / Any graduate
Full Stack Developer|Ganakyantra AI|Pune|Hybrid|Full-time|IT & Software|2|50000|80000|3|5|React, Node.js, MongoDB, AWS|BE / B.Tech / MCA
Graphic Design Intern|Rangaresha Studio|Pune|On-site|Internship|Design|0|7000|12000|3|1|Photoshop, Illustrator, Canva|Any student or graduate
Pharmacist|Arogya Medico|Chhatrapati Sambhajinagar|On-site|Full-time|Healthcare|0|15000|22000|6|7|Dispensing, Inventory, Billing|D.Pharm / B.Pharm
Computer Teacher|Dnyanankur Academy|Kolhapur|On-site|Part-time|Teaching|0|10000|16000|2|8|MS Office, Basic programming, Teaching|B.Sc / BCA / MCA
Warehouse Supervisor|Tvarit Logistics|Thane|On-site|Full-time|Logistics|2|22000|30000|4|6|Inventory, Team handling, MS Excel|Any graduate
Production Trainee (NAPS)|Lohagad Auto Parts|Chhatrapati Sambhajinagar|On-site|Internship|Engineering|0|12000|15000|50|0|Machine operation, 5S, Safety|ITI / Diploma
Telecaller (Work from home)|Sahayak Connect|Remote|Remote|Part-time|Customer Support|0|9000|14000|30|1|Hindi, Marathi, Communication|12th pass
Civil Site Engineer|Girisadan Infra|Nashik|On-site|Full-time|Engineering|1|20000|30000|5|9|AutoCAD, Site supervision, Estimation|Diploma / BE Civil
PHP Laravel Developer|Nimbaraa Softworks|Nagpur|On-site|Full-time|IT & Software|1|25000|42000|4|4|PHP, Laravel, MySQL, REST API|BCA / MCA / BE
MIS Executive|Vishwasnidhi Finance|Pune|On-site|Full-time|Office & Admin|1|20000|28000|3|3|Advanced Excel, Power BI, SQL|Any graduate
Primary School Teacher|Dnyanankur Academy|Solapur|On-site|Full-time|Teaching|0|13000|18000|7|10|Teaching, Marathi, English|D.Ed / B.Ed
`.trim().split('\n');

const DUTIES = {
  'IT & Software': ['Build and test features with guidance from senior developers', 'Fix bugs and write clean, readable code', 'Take part in daily stand-ups and code reviews'],
  'Customer Support': ['Answer customer calls and messages politely', 'Record each issue and follow up until it is solved', 'Meet daily quality and response targets'],
  'Office & Admin': ['Maintain accurate records and daily reports', 'Handle documents, email and office coordination', 'Support the team with routine admin work'],
  Marketing: ['Create content for social media and the website', 'Track campaign results and share weekly reports', 'Research topics and keywords'],
  Engineering: ['Follow drawings and safety standards on site', 'Inspect quality and record measurements', 'Report daily progress to the supervisor'],
  'Accounts & Finance': ['Maintain ledgers, vouchers and daily entries', 'Prepare reports and verify documents', 'Coordinate with customers and auditors'],
  Sales: ['Meet customers and explain products clearly', 'Follow up on leads and close sales', 'Update daily visits and results'],
  HR: ['Source and call candidates', 'Schedule interviews and follow up', 'Maintain recruitment data in Excel'],
  Healthcare: ['Provide safe and careful service to patients', 'Maintain records and stock', 'Work with doctors and senior staff'],
  Design: ['Design screens, posts and brand creatives', 'Work with the team on feedback and changes', 'Keep design files organised'],
  Logistics: ['Complete pickups, deliveries or stock movement on time', 'Check items and update the status', 'Follow safety rules'],
  Teaching: ['Plan and teach daily classes', 'Check assignments and track student progress', 'Communicate with parents and staff'],
};

const TIMES = ['09:30', '11:00', '14:00', '16:30', '10:00'];
const CYCLE = 10; // sample interviews repeat every 10 days so there is always something to show

const today = startOfDay();

function nextInterview(i) {
  const gap = (((i * 3) % CYCLE) - (dayNumber(today) % CYCLE) + CYCLE) % CYCLE;
  return toKey(addDays(today, gap));
}

export const jobs = rows.map((row, i) => {
  const [title, company, city, mode, type, category, exp, min, max, openings, posted, skills, qualification] = row.split('|');
  return {
    id: String(101 + i),
    title, company, city, mode, type, category, qualification,
    minExp: Number(exp),
    salaryMin: Number(min),
    salaryMax: Number(max),
    openings: Number(openings),
    postedDaysAgo: Number(posted),
    skills: skills.split(', '),
    duties: DUTIES[category],
    interview: {
      date: nextInterview(i),
      time: TIMES[(i + Math.floor(i / 10)) % TIMES.length],
      mode: mode === 'Remote' ? 'Online video call' : 'Walk-in',
      venue: mode === 'Remote' ? 'Link is shared before the interview' : `${company} office, ${city}`,
      bring: 'Resume, ID proof, mark sheets',
    },
  };
});

export const jobById = (id) => jobs.find((j) => j.id === id);
const uniq = (key) => [...new Set(jobs.map((j) => j[key]))].sort();
export const categories = uniq('category');
export const cities = uniq('city');
export const titles = uniq('title');
export const jobTypes = uniq('type');
export const modes = uniq('mode');
