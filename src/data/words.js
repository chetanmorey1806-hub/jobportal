// Every interface line in one place.
// {n}, {name} and similar are filled in by t('key', { n: 3 }).

const en = {
  // Header, bottom bar and footer
  'nav.home': 'Home', 'nav.jobs': 'Find jobs', 'nav.govt': 'Govt jobs', 'nav.interviews': 'Interviews', 'nav.prepare': 'Prepare',
  'nav.resume': 'Resume builder', 'nav.myJobs': 'My jobs', 'nav.profile': 'My profile',
  'tab.home': 'Home', 'tab.jobs': 'Jobs', 'tab.interviews': 'Interviews', 'tab.prepare': 'Prepare', 'tab.myJobs': 'My jobs', 'tab.govt': 'Govt jobs', 'nav.backHome': 'Back to home',
  'plan.left': '{n} free left', 'plan.price': '₹{n} plan', 'plan.premium': 'Premium', 'plan.premiumPlan': 'Premium plan',
  'plan.freeLeftLong': '{n} free direct applications left',
  'auth.login': 'Log in', 'auth.register': 'Register', 'auth.logout': 'Log out',

  // Menu
  'menu.open': 'Open menu', 'menu.close': 'Close menu', 'menu.account': 'My account',
  'menu.fresher': 'Fresher jobs', 'menu.remote': 'Work from home', 'menu.prepare': 'Interview preparation',
  'menu.applied': 'Applied jobs', 'menu.saved': 'Saved jobs', 'menu.profile': 'Profile and resume', 'menu.subscription': 'Subscription',

  // Install app
  'pwa.install': 'Install app', 'pwa.title': 'Get JobNexa24 on your phone',
  'pwa.why': 'Opens like an app from your home screen. No Play Store needed.',
  'pwa.ios': 'On iPhone: tap Share, then “Add to Home Screen”.',

  // Home
  'home.hi': 'Hi {name}', 'home.find': 'Find your', 'home.firstJob': 'first job', 'home.findEnd': '',
  'home.live': '{n} live jobs in India from official listings', 'home.liveNone': 'Live jobs in India from official listings',
  'home.create': 'Create your free account', 'home.createWhy': 'Save jobs, track interviews and apply faster',
  'quick.freshers': 'Freshers', 'quick.govt': 'Govt jobs', 'quick.resume': 'Resume', 'quick.remote': 'Remote', 'quick.interviews': 'Interviews', 'quick.prepare': 'Prepare',
  'home.govtTitle': 'Government jobs and exams', 'home.govtSub': 'MPSC, Police Bharti, SSC, Bank, Railway and more',
  'home.resumeTitle': 'Make your resume for free', 'home.resumeSub': 'Fill a form, download a clean PDF in minutes',
  'home.freeLeft': '{n} of {total} free direct applications left', 'home.freeFirst': 'First {total} direct applications are free',
  'home.after': 'After that, ₹{price} for {days} days. This portal never charges for live jobs', 'home.seePlan': 'See plan',
  'home.today': 'Today’s interviews', 'home.upcoming': 'Upcoming {n} days', 'home.noToday': 'No interviews today. Check the upcoming list.',
  'home.loading': 'Loading live jobs. The first load can take about 20 seconds.', 'home.loadFail': 'Live jobs could not load', 'home.retry': 'Try again',
  'home.fresherJobs': 'Fresher and internship jobs', 'home.latest': 'Latest live jobs', 'home.seeAll': 'See all',
  'home.byCategory': 'Browse by category', 'home.job': '{n} job', 'home.jobs': '{n} jobs',

  // Profile completeness
  'pp.label': 'Profile complete', 'pp.title': 'Your profile is {n}% complete', 'pp.done': 'Your profile is complete',
  'pp.nudge': 'A complete profile gets more replies from employers', 'pp.add': 'Add these to finish it:',
  'pp.f.name': 'Full name', 'pp.f.email': 'Email', 'pp.f.mobile': 'Mobile number', 'pp.f.qualification': 'Qualification',
  'pp.f.passoutYear': 'Passing year', 'pp.f.college': 'College or school', 'pp.f.city': 'City', 'pp.f.skills': 'Skills', 'pp.f.resume': 'Resume',

  // Profile page
  'prof.title': 'My profile', 'prof.sub': 'Your details and resume', 'prof.freePlan': 'Free plan', 'prof.unlimited': 'Unlimited applications',
  'prof.freeLeft': '{n} of {total} free applications left', 'prof.view': 'View', 'prof.upgrade': 'Upgrade',
  'prof.resume': 'Resume', 'prof.uploading': 'Uploading…', 'prof.uploadPdf': 'Upload PDF or Word file', 'prof.change': 'Change', 'prof.choose': 'Choose',
  'prof.viewResume': 'View resume', 'prof.build': 'No resume? Make one with the resume builder', 'prof.details': 'Details',
  'prof.saving': 'Saving…', 'prof.save': 'Save changes', 'prof.saved': 'Profile saved', 'prof.resumeSaved': 'Resume saved',
  'prof.emailSent': 'Saved. Open the link sent to your new email to change it.',

  // Resume builder
  'rb.title': 'Resume builder', 'rb.sub': 'Fill the form, see your resume, download a PDF', 'rb.download': 'Download resume (PDF)', 'rb.making': 'Making your PDF…',
  'rb.edit': 'Edit', 'rb.preview': 'Preview', 'rb.personal': 'Personal details', 'rb.name': 'Full name', 'rb.headline': 'Title (for example “B.Com fresher”)',
  'rb.phone': 'Mobile number', 'rb.email': 'Email', 'rb.city': 'City', 'rb.links': 'LinkedIn or GitHub (optional, separate with commas)',
  'rb.objective': 'Career objective', 'rb.objectiveLabel': '2 or 3 lines about the job you want', 'rb.sample': 'Write one for me',
  'rb.education': 'Education', 'rb.degree': 'Degree or class', 'rb.college': 'College or school', 'rb.year': 'Passing year', 'rb.score': 'Marks or CGPA',
  'rb.skills': 'Skills', 'rb.skillsLabel': 'Skills, separated with commas',
  'rb.projects': 'Projects', 'rb.projTitle': 'Project name', 'rb.detail': 'What you did', 'rb.linesHint': 'One point per line',
  'rb.experience': 'Internships and work (optional)', 'rb.role': 'Role', 'rb.company': 'Company', 'rb.period': 'When (for example Jun–Aug 2025)',
  'rb.more': 'More', 'rb.certs': 'Certificates and courses', 'rb.languages': 'Languages you know',
  'rb.add': 'Add', 'rb.remove': 'Remove', 'rb.reset': 'Start again', 'rb.resetAsk': 'Clear this resume and start again from your profile?',
  'rb.tip': 'Your resume is saved in this browser. The PDF downloads straight to your Downloads folder.', 'rb.upload': 'Then upload it to your profile.',

  // Government jobs
  'govt.title': 'Government jobs and exams', 'govt.sub': 'Maharashtra and central government recruitment, with official links',
  'govt.type': 'Type of job', 'govt.all': 'All', 'govt.myEdu': 'My education', 'govt.anyEdu': 'Show all', 'govt.count': '{n} exams',
  'govt.g.maharashtra': 'Maharashtra', 'govt.g.central': 'Central govt', 'govt.g.bank': 'Bank', 'govt.g.railway': 'Railway', 'govt.g.defence': 'Defence', 'govt.g.teaching': 'Teaching',
  'govt.edu': 'Education', 'govt.age': 'Usual age', 'govt.years': '{n} years', 'govt.noAge': 'No age limit', 'govt.stages': 'Selection steps',
  'govt.official': 'Official website', 'govt.none': 'No exams match. Choose another education or type.',
  'govt.disclaimer': 'Dates, vacancies and age limits change every year, and reserved categories get age relaxation. Always read the latest notification on the official website before applying.',
  'govt.notices': 'See every new notification',
  'edu.10th': '10th pass', 'edu.12th': '12th pass', 'edu.iti': 'ITI or Diploma', 'edu.graduate': 'Any graduate', 'edu.teacher': 'D.Ed or B.Ed',
  'stage.prelims': 'Prelims', 'stage.mains': 'Mains', 'stage.interview': 'Interview', 'stage.physical': 'Physical test', 'stage.written': 'Written exam',
  'stage.computer': 'Computer test', 'stage.skill': 'Typing or skill test', 'stage.medical': 'Medical', 'stage.documents': 'Document check',
  'stage.merit': 'Merit list from 10th marks', 'stage.language': 'Local language test', 'stage.aptitude': 'Aptitude test', 'stage.ssb': 'SSB interview',
};

export const WORDS = { en };
