// Interview preparation content. q = questions [question, how to answer]; quiz = [question, options, index of right option, why]
export const TOPICS = [
  {
    id: 'hr', name: 'HR and common', about: 'Asked in almost every interview',
    q: [
      ['Tell me about yourself.', 'Keep it to one minute: your name and course, one project or internship with your own role, your main skills, and why you want this job. Do not read out your resume.'],
      ['Why should we hire you?', 'Pick two needs from the job description and match each with proof: a project, a mark, a certificate or a result.'],
      ['What are your strengths?', 'Name two strengths that matter for this job and give a short real example of each.'],
      ['What is your weakness?', 'Choose a real but manageable weakness and say what you are doing to improve it. Avoid “I work too hard”.'],
      ['Why do you want to work here?', 'Read the company website first. Mention one thing they do, and how it fits what you want to learn.'],
      ['Where do you see yourself in five years?', 'Talk about growing in this field: first learn the role well, then take more responsibility. Keep it realistic.'],
      ['Tell me about a time you solved a problem.', 'Use STAR: Situation, Task, Action, Result. Spend most of the time on what you did.'],
      ['What salary do you expect?', 'Check the usual fresher range for the role and city. You can say you are open to the company’s range for freshers, or give a small range.'],
      ['Are you ready to relocate or work in shifts?', 'Answer honestly. If there is a limit, say it politely now and not after the offer.'],
      ['Do you have any questions for us?', 'Always ask something: What would my first month look like? What training is given? Who would I work with?'],
    ],
  },
  {
    id: 'aptitude', name: 'Aptitude', about: 'First round in many campus drives',
    q: [
      ['How should I plan time in an aptitude test?', 'Do the easy questions first. Leave any question that takes more than about a minute and come back later. Check whether wrong answers lose marks before guessing.'],
      ['Which topics should I revise first?', 'Percentages, ratio, averages, profit and loss, time and work, time and distance, number series and data tables.'],
    ],
    quiz: [
      ['What is 15% of 240?', ['32', '34', '36', '38'], 2, '10% is 24 and 5% is 12, so 15% is 36.'],
      ['A train covers 180 km in 3 hours. What is its speed?', ['50 km/h', '60 km/h', '70 km/h', '90 km/h'], 1, 'Speed is distance divided by time: 180 ÷ 3 = 60.'],
      ['Find the next number: 2, 6, 12, 20, 30, ?', ['36', '40', '42', '44'], 2, 'The gaps are 4, 6, 8, 10, so the next gap is 12.'],
      ['A can do a job in 10 days and B in 15 days. Together they need', ['5 days', '6 days', '8 days', '12 days'], 1, '1/10 + 1/15 = 1/6 of the job per day.'],
      ['Cost is ₹500 and selling price is ₹600. Profit percent is', ['15%', '16.7%', '20%', '25%'], 2, 'Profit 100 on a cost of 500 is 20%.'],
      ['The average of 10, 20, 30 and 40 is', ['20', '25', '30', '35'], 1, 'The total is 100; 100 ÷ 4 = 25.'],
      ['If 3 pens cost ₹45, how much do 7 pens cost?', ['₹95', '₹100', '₹105', '₹115'], 2, 'One pen is ₹15, so seven are ₹105.'],
      ['Divide ₹600 in the ratio 2 : 3. The smaller share is', ['₹200', '₹240', '₹300', '₹360'], 1, 'Five parts make 600, one part is 120, two parts are 240.'],
      ['Which one does not belong: Square, Circle, Triangle, Cube?', ['Square', 'Circle', 'Triangle', 'Cube'], 3, 'A cube is solid; the others are flat shapes.'],
      ['Simple interest on ₹2,000 at 5% a year for 2 years is', ['₹100', '₹150', '₹200', '₹250'], 2, '2000 × 5 × 2 ÷ 100 = 200.'],
    ],
  },
  {
    id: 'web', name: 'Web and React', about: 'HTML, CSS, JavaScript and React',
    q: [
      ['What is the difference between let, const and var?', 'let and const are block scoped; var is function scoped. const cannot be reassigned, but an object held in const can still change inside.'],
      ['What is the CSS box model?', 'Every element is content, then padding, then border, then margin. With box-sizing: border-box the width includes padding and border.'],
      ['What is the difference between == and ===?', '== converts types before comparing; === compares value and type. Prefer ===.'],
      ['What is a closure?', 'A function that remembers variables from the place where it was created, even after that outer function has finished.'],
      ['What is the difference between props and state in React?', 'Props come from the parent and are read only. State belongs to the component, and changing it makes the component render again.'],
      ['What does useEffect do?', 'It runs code after rendering to sync with something outside React, such as a request or a timer. The dependency list controls when it runs again; the returned function cleans up.'],
    ],
    quiz: [
      ['Which tag is right for the main page heading?', ['<head>', '<h1>', '<header>', '<title>'], 1, '<h1> is the top-level heading.'],
      ['typeof null in JavaScript gives', ['"null"', '"undefined"', '"object"', '"number"'], 2, 'It is an old JavaScript quirk that was never changed.'],
      ['Which method makes a new array from each item?', ['forEach', 'map', 'push', 'find'], 1, 'map returns a new array; forEach returns undefined.'],
      ['Which CSS makes a flex container?', ['display: flex', 'position: flex', 'float: flex', 'flex: 1'], 0, 'flex: 1 is for the items inside a container.'],
      ['In React, list items need a', ['ref', 'key', 'state', 'style'], 1, 'A stable key tells React which item is which.'],
      ['HTTP status 404 means', ['Server error', 'Not found', 'Success', 'Not logged in'], 1, '401 is for not logged in and 500 is a server error.'],
    ],
  },
  {
    id: 'java', name: 'Java', about: 'OOP and core Java',
    q: [
      ['What are the four pillars of OOP?', 'Encapsulation, inheritance, polymorphism and abstraction. Give one small example of each.'],
      ['Difference between overloading and overriding?', 'Overloading: same name, different parameters, decided at compile time. Overriding: a child class redefines a parent method, decided at run time.'],
      ['Difference between an interface and an abstract class?', 'A class can implement many interfaces but extend only one class. An abstract class can hold instance fields and constructors.'],
      ['Why is String immutable?', 'It makes strings safe to share, allows the string pool, and lets the hash code be cached. Use StringBuilder for many changes.'],
      ['What is the difference between ArrayList and LinkedList?', 'ArrayList is fast for access by index. LinkedList is cheap to insert at the ends but slow to reach the middle.'],
      ['What is the difference between checked and unchecked exceptions?', 'Checked ones, such as IOException, must be caught or declared. Unchecked ones extend RuntimeException.'],
    ],
    quiz: [
      ['Which keyword stops a class being extended?', ['static', 'final', 'private', 'abstract'], 1, 'A final class cannot have child classes.'],
      ['The size of int in Java is', ['2 bytes', '4 bytes', '8 bytes', 'Depends on the machine'], 1, 'It is always 32 bits.'],
      ['Which collection does not allow duplicates?', ['List', 'Set', 'ArrayList', 'Queue'], 1, 'A Set keeps unique elements.'],
      ['Two strings should be compared by content with', ['==', 'equals()', '=', 'match'], 1, '== compares references.'],
      ['A constructor has', ['void return type', 'int return type', 'no return type', 'any return type'], 2, 'A constructor has the class name and no return type.'],
      ['Which runs the bytecode?', ['javac', 'JVM', 'IDE', 'Linker'], 1, 'javac only compiles source to bytecode.'],
    ],
  },
  {
    id: 'python', name: 'Python', about: 'Basics for developer and AI roles',
    q: [
      ['Difference between a list and a tuple?', 'Lists can be changed; tuples cannot. A tuple of hashable items can be a dictionary key.'],
      ['What is a dictionary?', 'Key and value pairs with fast lookup by key. Keys must be hashable and unique.'],
      ['What are *args and **kwargs?', '*args collects extra positional arguments in a tuple; **kwargs collects extra named arguments in a dictionary.'],
      ['What is a decorator?', 'A function that takes a function and returns a new one with extra behaviour, such as logging or timing.'],
      ['Difference between is and ==?', '== checks equal value; is checks that both names point to the same object.'],
      ['How do you handle errors?', 'Use try and except with specific exceptions, else for the success path, and finally for clean-up.'],
    ],
    quiz: [
      ['What is len([1, 2, [3, 4]])?', ['2', '3', '4', 'Error'], 1, 'The inner list counts as one item.'],
      ['Which is immutable?', ['list', 'dict', 'set', 'tuple'], 3, 'A tuple cannot be changed after creation.'],
      ['7 // 2 gives', ['3.5', '3', '4', '1'], 1, '// is floor division.'],
      ['Which keyword defines a function?', ['func', 'def', 'function', 'lambda:'], 1, 'def name(): starts a function.'],
      ['list(range(3)) gives', ['[1, 2, 3]', '[0, 1, 2]', '[0, 1, 2, 3]', '[3]'], 1, 'range starts at 0 and stops before 3.'],
      ['"abc"[-1] gives', ['a', 'b', 'c', 'Error'], 2, 'Index -1 is the last character.'],
    ],
  },
  {
    id: 'sql', name: 'SQL', about: 'Databases and queries',
    q: [
      ['Difference between WHERE and HAVING?', 'WHERE filters rows before grouping; HAVING filters groups after GROUP BY.'],
      ['Explain the types of JOIN.', 'INNER keeps matches only. LEFT keeps all rows of the left table, RIGHT all of the right, and FULL keeps all of both.'],
      ['What is a primary key and a foreign key?', 'A primary key identifies each row uniquely and cannot be NULL. A foreign key refers to a key in another table.'],
      ['Difference between DELETE, TRUNCATE and DROP?', 'DELETE removes chosen rows, TRUNCATE empties the table, DROP removes the table itself.'],
      ['What is normalisation?', 'Organising tables to reduce repeated data. Be ready to explain 1NF, 2NF and 3NF with an example.'],
      ['What is an index?', 'A structure that speeds up searching. It uses space and makes inserts and updates a little slower.'],
    ],
    quiz: [
      ['Which clause sorts results?', ['GROUP BY', 'ORDER BY', 'SORT', 'HAVING'], 1, 'ORDER BY sorts; the default is ascending.'],
      ['Which removes duplicate rows from results?', ['UNIQUE', 'DISTINCT', 'ONLY', 'FILTER'], 1, 'SELECT DISTINCT returns unique rows.'],
      ['COUNT(column) counts', ['All rows', 'Non-NULL values', 'Unique values', 'NULL values'], 1, 'COUNT(*) counts all rows.'],
      ['To check for NULL, use', ['= NULL', '== NULL', 'IS NULL', 'LIKE NULL'], 2, 'Comparing with = NULL is never true.'],
      ['LIKE "A%" matches text that', ['ends with A', 'starts with A', 'contains A only', 'equals A%'], 1, '% stands for any characters after A.'],
      ['Which is a DDL command?', ['SELECT', 'INSERT', 'CREATE', 'UPDATE'], 2, 'CREATE, ALTER and DROP define structure.'],
    ],
  },
  {
    id: 'data', name: 'Data and Excel', about: 'Analyst and MIS roles',
    q: [
      ['What is the difference between VLOOKUP and XLOOKUP?', 'VLOOKUP looks only to the right and needs a column number. XLOOKUP can look either way and can return a value when nothing is found.'],
      ['What is a pivot table used for?', 'To summarise a large table quickly, for example sales by city and month, without formulas.'],
      ['How do you clean messy data?', 'Remove duplicates, fix formats, handle missing values, check odd values, and keep a copy of the original.'],
      ['Mean, median and mode: when do you use each?', 'Mean for balanced data, median when there are extreme values, mode for the most common item.'],
      ['Tell me about a report you made.', 'Say who needed it, where the data came from, what you found and what decision it helped.'],
    ],
    quiz: [
      ['Which symbol starts an Excel formula?', ['#', '=', '@', '&'], 1, 'Every formula starts with =.'],
      ['$A$1 is', ['a relative reference', 'an absolute reference', 'an error', 'a text value'], 1, '$ fixes the column and the row.'],
      ['The median of 3, 9, 4, 7, 5 is', ['4', '5', '7', '9'], 1, 'Sorted: 3, 4, 5, 7, 9. The middle is 5.'],
      ['Best chart for a trend over months?', ['Pie', 'Line', 'Table', 'Scatter'], 1, 'A line chart shows change over time.'],
      ['Which function adds only matching cells?', ['SUM', 'SUMIF', 'COUNT', 'AVERAGE'], 1, 'SUMIF adds cells that meet a condition.'],
    ],
  },
  {
    id: 'support', name: 'Customer support', about: 'Voice, chat and BPO roles',
    q: [
      ['How will you handle an angry customer?', 'Listen without interrupting, apologise for the trouble, repeat the problem, give a solution with a time, and follow up.'],
      ['What will you do if you do not know the answer?', 'Say you will check, place a short hold with permission, ask a senior or the knowledge base, and come back with a clear answer.'],
      ['What is good customer service?', 'Solving the problem quickly and politely, so the customer does not need to call again.'],
      ['Are you comfortable with rotational shifts?', 'Answer honestly and mention travel if it matters.'],
      ['Explain how to make tea to someone who has never done it.', 'This checks clarity. Use short steps in order and avoid filler words.'],
    ],
  },
  {
    id: 'sales', name: 'Sales', about: 'Field sales and business development',
    q: [
      ['Sell me this pen.', 'Ask what the person needs first. Match one feature to that need, then ask for the order.'],
      ['How do you handle “It is too expensive”?', 'Ask what they compare it with, explain the value in their terms, and offer a suitable option before any discount.'],
      ['How will you find new customers?', 'References, local visits, calls, LinkedIn, events and old customers. Explain how you would track each lead.'],
      ['How do you deal with missing a target?', 'Show that you check numbers early: how many calls, meetings and closes. Say what you would change.'],
      ['What do you know about our product?', 'Prepare two products, who buys them and one competitor.'],
    ],
  },
  {
    id: 'accounts', name: 'Accounts and finance', about: 'Accounts assistant and finance roles',
    q: [
      ['What are the three golden rules of accounting?', 'Personal: debit the receiver, credit the giver. Real: debit what comes in, credit what goes out. Nominal: debit expenses and losses, credit incomes and gains.'],
      ['What is a trial balance?', 'A list of ledger balances to check that total debits equal total credits. It does not show every error.'],
      ['What is the difference between CGST, SGST and IGST?', 'CGST and SGST apply to a sale within a state. IGST applies to a sale between states.'],
      ['What is depreciation?', 'Spreading the cost of a fixed asset over its useful life. Know straight line and written down value.'],
      ['What is bank reconciliation?', 'Matching the cash book with the bank statement and explaining differences such as uncleared cheques and bank charges.'],
    ],
    quiz: [
      ['Assets equal', ['Liabilities − Capital', 'Liabilities + Capital', 'Income + Expenses', 'Capital − Income'], 1, 'This is the accounting equation.'],
      ['Salary paid is', ['Personal account', 'Real account', 'Nominal account', 'Asset'], 2, 'It is an expense, so nominal.'],
      ['A sale between two states attracts', ['CGST', 'SGST', 'IGST', 'CGST + SGST'], 2, 'Inter-state supply attracts IGST.'],
      ['Which is a current asset?', ['Building', 'Machinery', 'Debtors', 'Furniture'], 2, 'Debtors are expected to pay soon.'],
      ['The balance sheet shows', ['Profit for the year', 'Financial position on a date', 'Cash spent', 'Only sales'], 1, 'Profit is shown in the profit and loss account.'],
    ],
  },
  {
    id: 'marketing', name: 'Marketing', about: 'Digital and content roles',
    q: [
      ['What is SEO?', 'Improving pages so they appear higher in unpaid search: useful content, right keywords, page speed and links from other sites.'],
      ['What is the difference between SEO and paid search?', 'SEO takes time and has no cost per click. Paid search brings traffic quickly but stops when the budget stops.'],
      ['How do you measure a campaign?', 'Start with the goal, then pick numbers: reach, click rate, conversion rate, cost per lead.'],
      ['How would you promote our product to students?', 'Give one clear message, two channels, a small budget and how you would measure the result.'],
      ['Show me content you have made.', 'Keep three good samples ready and explain the aim and result of each.'],
    ],
  },
];

export const topicById = (id) => TOPICS.find((t) => t.id === id);

const BY_TITLE = [
  ['java', /\bjava\b/i], ['python', /python|machine learning|\bai\b/i], ['sql', /\bsql\b|database/i],
  ['web', /react|front|web|php|node|full ?stack|\bui\b|javascript/i], ['data', /data|analyst|mis|excel/i],
];
const BY_CATEGORY = {
  'IT & Software': 'web', 'Data & Analytics': 'data', 'Customer Support': 'support', Sales: 'sales', Marketing: 'marketing',
  'Accounts & Finance': 'accounts', 'Office & Admin': 'data', Operations: 'data', Design: 'web',
};
// \bjava\b must not match "JavaScript", and role titles beat the category.
export const topicFor = (title = '', category = '') =>
  (BY_TITLE.find(([, re]) => re.test(title)) || [])[0] || BY_CATEGORY[category] || 'hr';

// Checklist for one interview. `before` = do this from that many days before.
export const CHECKLIST = [
  ['company', 7, 'Read the company website and the job description'],
  ['resume', 6, 'Update your resume and keep 2 printed copies'],
  ['topic', 5, 'Practise the questions for this role'],
  ['intro', 4, 'Say your one-minute introduction aloud 5 times'],
  ['mock', 3, 'Finish one mock interview'],
  ['docs', 2, 'Keep ID proof, mark sheets and photos in one folder'],
  ['clothes', 1, 'Iron your clothes and check the route or video link'],
  ['early', 0, 'Reach 15 minutes early, or join the call 5 minutes early'],
];
