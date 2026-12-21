// Warning signs of a fake job in its text. A sign is not proof: the page says "be careful", never "this is fake".

const SIGNS = [
  [/(registration|joining|security|processing|training|application|interview|verification|kit|uniform|document(ation)?)\s*(fee|fees|charges?|amount|deposit)/i,
    'Asks for a fee (registration, training, kit or security deposit)'],
  [/\b(pay|deposit|transfer)\b[^.]{0,40}(₹|\brs\.?|\binr\b)\s?\d/i, 'Asks you to pay or transfer money'],
  [/(share|send|give)[^.]{0,30}\b(otp|bank (details|account)|aadhaa?r|pan card|upi pin|cvv|atm pin)\b/i, 'Asks for OTP, bank, UPI or Aadhaar details'],
  [/(no interview|without (any )?interview|direct (joining|selection)|100\s?% (job|placement|selection)|guarantee(d)? (job|placement|selection))/i,
    'Promises a job without an interview or a guaranteed job'],
  [/(earn|income|salary)[^.]{0,30}(₹|\brs\.?)\s?\d[\d,]*\s*(\/|per|a|daily|every)\s*(day|week)|daily (payout|income|payment)/i,
    'Promises big daily or weekly earnings'],
  [/(whatsapp|telegram)\s*(only|me|us\b|on\b|number)|(contact|message|chat)[^.]{0,15}(whatsapp|telegram)/i,
    'Asks you to talk only on WhatsApp or Telegram'],
  [/(work from home|data entry|typing|form filling|copy[- ]paste|like and earn|task based)[^.]{0,50}(earn|₹|\brs\.?)/i,
    'Easy home work for high pay'],
];

// Real companies often write "we never charge any fee" or "do not share your OTP": such sentences are warnings,
// not signs, so the money and contact checks skip sentences that say no / never / not.
const NEGATED = /\b(never|not|no|don'?t|doesn'?t|won'?t|nor|beware|fraud|scam|fake)\b/i;
// Fee, payment, OTP and WhatsApp signs. "No interview" and the earnings signs are not skipped.
const NEGATABLE = new Set([0, 1, 2, 5]);

export function scamSigns(text = '') {
  const sentences = text.split(/(?<=[.!?\n])\s+/);
  return SIGNS.filter(([re], i) => sentences.some((x) => re.test(x) && !(NEGATABLE.has(i) && NEGATED.test(x))))
    .map(([, why]) => why);
}

export const SAFETY_TIPS = [
  'A real company never asks for money to give you a job, an interview, training or a uniform.',
  'Never share an OTP, UPI PIN, bank password or Aadhaar copy with a recruiter before you have an offer letter.',
  'Check the company: look for its website, office address and reviews. Big companies hire through their own careers page.',
  'Be careful when a recruiter talks only on WhatsApp or Telegram, or uses a Gmail or Yahoo email address.',
  'High pay for easy work from home (typing, likes, data entry) is almost always a trap.',
  'Go to walk-in interviews in the daytime, at an office, and tell someone at home where you are going.',
];
