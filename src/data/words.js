// Every translated line. English is the fallback, so a key missing in Marathi shows English, never a blank.
// {n}, {name} and similar are filled in by t('key', { n: 3 }).

const en = {
  'lang.switch': 'Change language to Marathi',

  // Header, bottom bar and footer
  'nav.home': 'Home', 'nav.jobs': 'Find jobs', 'nav.govt': 'Govt jobs', 'nav.interviews': 'Interviews', 'nav.prepare': 'Prepare',
  'nav.resume': 'Resume builder', 'nav.myJobs': 'My jobs', 'nav.profile': 'My profile',
  'tab.home': 'Home', 'tab.jobs': 'Jobs', 'tab.interviews': 'Interviews', 'tab.prepare': 'Prepare', 'tab.myJobs': 'My jobs',
  'plan.left': '{n} free left', 'plan.price': '₹{n} plan', 'plan.premium': 'Premium', 'plan.premiumPlan': 'Premium plan',
  'plan.freeLeftLong': '{n} free direct applications left',
  'auth.login': 'Log in', 'auth.register': 'Register', 'auth.logout': 'Log out',

  // Menu
  'menu.open': 'Open menu', 'menu.close': 'Close menu', 'menu.account': 'My account',
  'menu.fresher': 'Fresher jobs', 'menu.remote': 'Work from home', 'menu.prepare': 'Interview preparation',
  'menu.applied': 'Applied jobs', 'menu.saved': 'Saved jobs', 'menu.profile': 'Profile and resume', 'menu.subscription': 'Subscription',

  // Install app
  'pwa.install': 'Install app', 'pwa.title': 'Get JobKatta on your phone',
  'pwa.why': 'Opens like an app from your home screen. No Play Store needed.',
  'pwa.ios': 'On iPhone: tap Share, then “Add to Home Screen”.',

  // Home
  'home.hi': 'Hi {name}', 'home.find': 'Find your', 'home.firstJob': 'first job', 'home.findEnd': '',
  'home.live': '{n} live jobs in India from official listings', 'home.liveNone': 'Live jobs in India from official listings',
  'home.create': 'Create your account', 'home.createWhy': 'to save jobs and track interviews',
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
  'rb.title': 'Resume builder', 'rb.sub': 'Fill the form, see your resume, download a PDF', 'rb.download': 'Download PDF',
  'rb.edit': 'Edit', 'rb.preview': 'Preview', 'rb.personal': 'Personal details', 'rb.name': 'Full name', 'rb.headline': 'Title (for example “B.Com fresher”)',
  'rb.phone': 'Mobile number', 'rb.email': 'Email', 'rb.city': 'City', 'rb.links': 'LinkedIn or GitHub (optional, separate with commas)',
  'rb.objective': 'Career objective', 'rb.objectiveLabel': '2 or 3 lines about the job you want', 'rb.sample': 'Write one for me',
  'rb.education': 'Education', 'rb.degree': 'Degree or class', 'rb.college': 'College or school', 'rb.year': 'Passing year', 'rb.score': 'Marks or CGPA',
  'rb.skills': 'Skills', 'rb.skillsLabel': 'Skills, separated with commas',
  'rb.projects': 'Projects', 'rb.projTitle': 'Project name', 'rb.detail': 'What you did', 'rb.linesHint': 'One point per line',
  'rb.experience': 'Internships and work (optional)', 'rb.role': 'Role', 'rb.company': 'Company', 'rb.period': 'When (for example Jun–Aug 2025)',
  'rb.more': 'More', 'rb.certs': 'Certificates and courses', 'rb.languages': 'Languages you know',
  'rb.add': 'Add', 'rb.remove': 'Remove', 'rb.reset': 'Start again', 'rb.resetAsk': 'Clear this resume and start again from your profile?',
  'rb.tip': 'Your resume is saved in this browser. In the print window, choose “Save as PDF”.', 'rb.upload': 'Then upload it to your profile.',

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

const mr = {
  'lang.switch': 'भाषा इंग्रजीत बदला',

  'nav.home': 'मुख्यपृष्ठ', 'nav.jobs': 'नोकरी शोधा', 'nav.govt': 'सरकारी नोकरी', 'nav.interviews': 'मुलाखती', 'nav.prepare': 'तयारी',
  'nav.resume': 'रेझ्युमे बनवा', 'nav.myJobs': 'माझ्या नोकऱ्या', 'nav.profile': 'माझे प्रोफाइल',
  'tab.home': 'होम', 'tab.jobs': 'नोकऱ्या', 'tab.interviews': 'मुलाखती', 'tab.prepare': 'तयारी', 'tab.myJobs': 'माझे',
  'plan.left': '{n} मोफत बाकी', 'plan.price': '₹{n} प्लॅन', 'plan.premium': 'प्रीमियम', 'plan.premiumPlan': 'प्रीमियम प्लॅन',
  'plan.freeLeftLong': '{n} मोफत थेट अर्ज बाकी',
  'auth.login': 'लॉग इन', 'auth.register': 'नोंदणी', 'auth.logout': 'लॉग आउट',

  'menu.open': 'मेनू उघडा', 'menu.close': 'मेनू बंद करा', 'menu.account': 'माझे खाते',
  'menu.fresher': 'फ्रेशर नोकऱ्या', 'menu.remote': 'घरून काम', 'menu.prepare': 'मुलाखतीची तयारी',
  'menu.applied': 'अर्ज केलेल्या नोकऱ्या', 'menu.saved': 'सेव्ह केलेल्या नोकऱ्या', 'menu.profile': 'प्रोफाइल आणि रेझ्युमे', 'menu.subscription': 'सबस्क्रिप्शन',

  'pwa.install': 'ॲप इन्स्टॉल करा', 'pwa.title': 'JobKatta तुमच्या फोनवर घ्या',
  'pwa.why': 'होम स्क्रीनवरून ॲपसारखे उघडते. Play Store ची गरज नाही.',
  'pwa.ios': 'iPhone वर: Share दाबा, मग “Add to Home Screen” निवडा.',

  'home.hi': 'नमस्कार {name}', 'home.find': 'तुमची', 'home.firstJob': 'पहिली नोकरी', 'home.findEnd': ' शोधा',
  'home.live': 'अधिकृत यादीतून भारतातील {n} चालू नोकऱ्या', 'home.liveNone': 'अधिकृत यादीतून भारतातील चालू नोकऱ्या',
  'home.create': 'तुमचे खाते तयार करा', 'home.createWhy': 'आणि नोकऱ्या सेव्ह करा, मुलाखती ट्रॅक करा',
  'quick.freshers': 'फ्रेशर', 'quick.govt': 'सरकारी', 'quick.resume': 'रेझ्युमे', 'quick.remote': 'घरून काम', 'quick.interviews': 'मुलाखती', 'quick.prepare': 'तयारी',
  'home.govtTitle': 'सरकारी नोकऱ्या आणि परीक्षा', 'home.govtSub': 'MPSC, पोलीस भरती, SSC, बँक, रेल्वे आणि बरेच काही',
  'home.resumeTitle': 'मोफत रेझ्युमे बनवा', 'home.resumeSub': 'फॉर्म भरा, काही मिनिटांत PDF डाउनलोड करा',
  'home.freeLeft': '{total} पैकी {n} मोफत थेट अर्ज बाकी', 'home.freeFirst': 'पहिले {total} थेट अर्ज मोफत',
  'home.after': 'त्यानंतर {days} दिवसांसाठी ₹{price}. चालू नोकऱ्यांसाठी कधीच पैसे लागत नाहीत', 'home.seePlan': 'प्लॅन पहा',
  'home.today': 'आजच्या मुलाखती', 'home.upcoming': 'पुढील {n} दिवस', 'home.noToday': 'आज मुलाखती नाहीत. पुढील यादी पहा.',
  'home.loading': 'चालू नोकऱ्या लोड होत आहेत. पहिल्यांदा सुमारे 20 सेकंद लागू शकतात.', 'home.loadFail': 'चालू नोकऱ्या लोड झाल्या नाहीत', 'home.retry': 'पुन्हा प्रयत्न करा',
  'home.fresherJobs': 'फ्रेशर आणि इंटर्नशिप नोकऱ्या', 'home.latest': 'नवीन चालू नोकऱ्या', 'home.seeAll': 'सर्व पहा',
  'home.byCategory': 'प्रकारानुसार पहा', 'home.job': '{n} नोकरी', 'home.jobs': '{n} नोकऱ्या',

  'pp.label': 'प्रोफाइल पूर्ण', 'pp.title': 'तुमचे प्रोफाइल {n}% पूर्ण आहे', 'pp.done': 'तुमचे प्रोफाइल पूर्ण आहे',
  'pp.nudge': 'पूर्ण प्रोफाइलला कंपन्यांकडून जास्त प्रतिसाद मिळतो', 'pp.add': 'पूर्ण करण्यासाठी हे भरा:',
  'pp.f.name': 'पूर्ण नाव', 'pp.f.email': 'ईमेल', 'pp.f.mobile': 'मोबाईल नंबर', 'pp.f.qualification': 'शिक्षण',
  'pp.f.passoutYear': 'उत्तीर्ण वर्ष', 'pp.f.college': 'कॉलेज किंवा शाळा', 'pp.f.city': 'शहर', 'pp.f.skills': 'कौशल्ये', 'pp.f.resume': 'रेझ्युमे',

  'prof.title': 'माझे प्रोफाइल', 'prof.sub': 'तुमची माहिती आणि रेझ्युमे', 'prof.freePlan': 'मोफत प्लॅन', 'prof.unlimited': 'अमर्यादित अर्ज',
  'prof.freeLeft': '{total} पैकी {n} मोफत अर्ज बाकी', 'prof.view': 'पहा', 'prof.upgrade': 'अपग्रेड',
  'prof.resume': 'रेझ्युमे', 'prof.uploading': 'अपलोड होत आहे…', 'prof.uploadPdf': 'PDF किंवा Word फाइल अपलोड करा', 'prof.change': 'बदला', 'prof.choose': 'निवडा',
  'prof.viewResume': 'रेझ्युमे पहा', 'prof.build': 'रेझ्युमे नाही? रेझ्युमे बिल्डरने बनवा', 'prof.details': 'माहिती',
  'prof.saving': 'सेव्ह होत आहे…', 'prof.save': 'बदल सेव्ह करा', 'prof.saved': 'प्रोफाइल सेव्ह झाले', 'prof.resumeSaved': 'रेझ्युमे सेव्ह झाला',
  'prof.emailSent': 'सेव्ह झाले. नवीन ईमेलवर आलेली लिंक उघडून ईमेल बदला.',

  'rb.title': 'रेझ्युमे बिल्डर', 'rb.sub': 'फॉर्म भरा, रेझ्युमे पहा, PDF डाउनलोड करा', 'rb.download': 'PDF डाउनलोड करा',
  'rb.edit': 'भरा', 'rb.preview': 'पहा', 'rb.personal': 'वैयक्तिक माहिती', 'rb.name': 'पूर्ण नाव', 'rb.headline': 'शीर्षक (उदा. “B.Com fresher”)',
  'rb.phone': 'मोबाईल नंबर', 'rb.email': 'ईमेल', 'rb.city': 'शहर', 'rb.links': 'LinkedIn किंवा GitHub (ऐच्छिक, स्वल्पविरामाने वेगळे करा)',
  'rb.objective': 'करिअर उद्दिष्ट', 'rb.objectiveLabel': 'तुम्हाला हवी असलेल्या नोकरीबद्दल 2-3 ओळी (इंग्रजीत)', 'rb.sample': 'माझ्यासाठी लिहा',
  'rb.education': 'शिक्षण', 'rb.degree': 'पदवी किंवा इयत्ता', 'rb.college': 'कॉलेज किंवा शाळा', 'rb.year': 'उत्तीर्ण वर्ष', 'rb.score': 'गुण किंवा CGPA',
  'rb.skills': 'कौशल्ये', 'rb.skillsLabel': 'कौशल्ये, स्वल्पविरामाने वेगळी करा',
  'rb.projects': 'प्रोजेक्ट्स', 'rb.projTitle': 'प्रोजेक्टचे नाव', 'rb.detail': 'तुम्ही काय केले', 'rb.linesHint': 'प्रत्येक मुद्दा नवीन ओळीत',
  'rb.experience': 'इंटर्नशिप आणि काम (ऐच्छिक)', 'rb.role': 'पद', 'rb.company': 'कंपनी', 'rb.period': 'कालावधी (उदा. Jun–Aug 2025)',
  'rb.more': 'इतर', 'rb.certs': 'प्रमाणपत्रे आणि कोर्सेस', 'rb.languages': 'तुम्हाला येणाऱ्या भाषा',
  'rb.add': 'जोडा', 'rb.remove': 'काढा', 'rb.reset': 'पुन्हा सुरू करा', 'rb.resetAsk': 'हा रेझ्युमे पुसून प्रोफाइलमधून पुन्हा सुरू करायचा?',
  'rb.tip': 'तुमचा रेझ्युमे या ब्राउझरमध्ये सेव्ह राहतो. प्रिंट विंडोमध्ये “Save as PDF” निवडा.', 'rb.upload': 'मग तो प्रोफाइलमध्ये अपलोड करा.',

  'govt.title': 'सरकारी नोकऱ्या आणि परीक्षा', 'govt.sub': 'महाराष्ट्र आणि केंद्र सरकारी भरती, अधिकृत लिंकसह',
  'govt.type': 'नोकरीचा प्रकार', 'govt.all': 'सर्व', 'govt.myEdu': 'माझे शिक्षण', 'govt.anyEdu': 'सर्व दाखवा', 'govt.count': '{n} परीक्षा',
  'govt.g.maharashtra': 'महाराष्ट्र', 'govt.g.central': 'केंद्र सरकार', 'govt.g.bank': 'बँक', 'govt.g.railway': 'रेल्वे', 'govt.g.defence': 'संरक्षण', 'govt.g.teaching': 'शिक्षक',
  'govt.edu': 'शिक्षण', 'govt.age': 'साधारण वय', 'govt.years': '{n} वर्षे', 'govt.noAge': 'वयोमर्यादा नाही', 'govt.stages': 'निवड प्रक्रिया',
  'govt.official': 'अधिकृत वेबसाइट', 'govt.none': 'जुळणाऱ्या परीक्षा नाहीत. दुसरे शिक्षण किंवा प्रकार निवडा.',
  'govt.disclaimer': 'तारखा, जागा आणि वयोमर्यादा दरवर्षी बदलतात, आणि राखीव प्रवर्गांना वयात सवलत असते. अर्ज करण्यापूर्वी अधिकृत वेबसाइटवरील नवीन जाहिरात नक्की वाचा.',
  'govt.notices': 'सर्व नवीन जाहिराती इथे पहा',
  'edu.10th': '10वी पास', 'edu.12th': '12वी पास', 'edu.iti': 'ITI किंवा डिप्लोमा', 'edu.graduate': 'कोणताही पदवीधर', 'edu.teacher': 'D.Ed किंवा B.Ed',
  'stage.prelims': 'पूर्व परीक्षा', 'stage.mains': 'मुख्य परीक्षा', 'stage.interview': 'मुलाखत', 'stage.physical': 'शारीरिक चाचणी', 'stage.written': 'लेखी परीक्षा',
  'stage.computer': 'संगणक परीक्षा', 'stage.skill': 'टायपिंग किंवा कौशल्य चाचणी', 'stage.medical': 'वैद्यकीय तपासणी', 'stage.documents': 'कागदपत्र तपासणी',
  'stage.merit': '10वीच्या गुणांवर गुणवत्ता यादी', 'stage.language': 'स्थानिक भाषा चाचणी', 'stage.aptitude': 'ॲप्टिट्यूड चाचणी', 'stage.ssb': 'SSB मुलाखत',
};

export const WORDS = { en, mr };
