// POST /api/ai-fill — admin only. Reads a pasted job advertisement or a poster photo and returns
// the job form fields. Nothing is saved here: the admin checks the form and posts it.
// Vercel → Environment Variables: ANTHROPIC_API_KEY (and SUPABASE_SERVICE_ROLE_KEY, already set).
import Anthropic from '@anthropic-ai/sdk';
import { bodyOf, supa, tokenOf } from './_mail.js';

export const config = { maxDuration: 60 };

const CATEGORIES = ['IT & Software', 'Data & Analytics', 'Customer Support', 'Office & Admin', 'Sales', 'Marketing', 'Accounts & Finance',
  'Banking', 'HR', 'Engineering', 'Manufacturing', 'Healthcare', 'Teaching', 'Design', 'Logistics', 'Operations', 'Other'];
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_TEXT = 8000;
const MAX_IMAGE = 3_500_000; // base64 characters (about 2.6 MB); the browser shrinks photos before sending

const str = { type: ['string', 'null'] };
const int = { type: ['integer', 'null'] };
const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['title', 'company', 'city', 'office_address', 'mode', 'type', 'category', 'min_exp', 'salary_min', 'salary_max',
    'openings', 'qualification', 'skills', 'description', 'last_date', 'interview', 'warnings'],
  properties: {
    title: str,
    company: str,
    city: str,
    office_address: str,
    mode: { type: 'string', enum: ['On-site', 'Hybrid', 'Remote'] },
    type: { type: 'string', enum: ['Full-time', 'Part-time', 'Internship', 'Contract'] },
    category: { type: 'string', enum: CATEGORIES },
    min_exp: { type: 'integer', enum: [0, 1, 2, 3, 5] },
    salary_min: int,
    salary_max: int,
    openings: int,
    qualification: str,
    skills: str,
    description: { type: 'string' },
    last_date: str,
    interview: {
      type: 'object',
      additionalProperties: false,
      required: ['kind', 'date', 'from', 'to', 'venue'],
      properties: {
        kind: { type: 'string', enum: ['none', 'walkin', 'online'] },
        date: str,
        from: str,
        to: str,
        venue: str,
      },
    },
    warnings: { type: 'array', items: { type: 'string' } },
  },
};

const instructions = (today) => `You turn an Indian job advertisement (pasted text, or a photo of a poster or newspaper ad) into the fields of a job form on JobNexa24, a job portal for students and freshers. Today is ${today} (India time).

Rules:
- Use only what the advertisement says. Never invent a company, address, date, salary or phone number. If something is not stated, return null (for text and numbers) or the closest safe choice for the fixed lists: mode "On-site", type "Full-time", category "Other", min_exp 0.
- title: the job role in plain English title case, for example "Customer Support Executive". If the ad lists several roles, use the main one and name the others in the description.
- city: one city name, for example "Pune". office_address: the street address of the office if given.
- min_exp: 0 for freshers or when not stated, else the nearest lower value from the list.
- salary_min / salary_max: rupees per month as whole numbers. Convert yearly amounts (LPA, CTC per year) by dividing by 12, and "15k" to 15000. Null when not given.
- last_date and interview.date: YYYY-MM-DD. Work out dates like "this Saturday" from today's date. Times in 24-hour HH:MM.
- interview.kind: "walkin" for walk-in drives, "online" for video or phone interviews, else "none" (then the other interview fields are null).
- skills: short comma-separated list.
- description: 60 to 200 words of clear, simple English for students: the work, timings, benefits, documents to carry and how to apply, as the ad says them. Keep the company's contact details only if the ad gives them for applying. No marketing fluff.
- warnings: short notes for the admin who checks the result. Add one when the ad asks candidates for money (registration, training, security deposit or kit fee), promises unrealistic pay, uses only a personal phone number or personal email with no company name, or when a field was hard to read or guessed. Empty list when nothing needs attention.`;

async function isAdmin(db, token) {
  const user = await db.userFromToken(token);
  if (!user?.id) return false;
  const rows = await db.get(`/rest/v1/admins?user_id=eq.${encodeURIComponent(user.id)}&select=user_id`);
  return rows.length > 0;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Not allowed' });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(503).json({ error: 'AI is not set up yet. Add ANTHROPIC_API_KEY in Vercel.' });
  const db = supa();
  if (!db) return res.status(503).json({ error: 'Server is not set up.' });
  try {
    if (!(await isAdmin(db, tokenOf(req)))) return res.status(403).json({ error: 'Only the admin can use this.' });
  } catch {
    return res.status(503).json({ error: 'Could not check your account. Try again.' });
  }

  let body;
  try { body = bodyOf(req); } catch { return res.status(400).json({ error: 'Bad request' }); }
  const text = typeof body.text === 'string' ? body.text.trim() : '';
  const image = body.image && typeof body.image.data === 'string' ? body.image : null;
  if (!text && !image) return res.status(400).json({ error: 'Paste the advertisement or add a photo.' });
  if (text.length > MAX_TEXT) return res.status(400).json({ error: `Keep the text under ${MAX_TEXT} characters.` });
  if (image && (!IMAGE_TYPES.includes(image.type) || image.data.length > MAX_IMAGE || !/^[A-Za-z0-9+/=]+$/.test(image.data))) {
    return res.status(400).json({ error: 'Use a JPG, PNG or WebP photo under 2.5 MB.' });
  }

  const content = [];
  if (image) content.push({ type: 'image', source: { type: 'base64', media_type: image.type, data: image.data } });
  content.push({ type: 'text', text: text ? `Advertisement:\n\n${text}` : 'The advertisement is in the photo above.' });
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

  const client = new Anthropic();
  try {
    const msg = await client.beta.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 16000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA } },
      system: instructions(today),
      messages: [{ role: 'user', content }],
    }, { timeout: 55_000, maxRetries: 1 });

    if (msg.stop_reason === 'refusal') return res.status(422).json({ error: 'The AI could not read this advertisement. Fill the form by hand.' });
    if (msg.stop_reason === 'max_tokens') return res.status(422).json({ error: 'The advertisement is too long. Paste a shorter part.' });
    const out = msg.content.find((b) => b.type === 'text');
    let fields;
    try { fields = JSON.parse(out?.text || ''); } catch { return res.status(502).json({ error: 'The AI reply was not complete. Try again.' }); }
    return res.status(200).json({ fields });
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return res.status(429).json({ error: 'Too many requests. Wait a minute and try again.' });
    if (e instanceof Anthropic.AuthenticationError) { console.error('[ai-fill] bad ANTHROPIC_API_KEY'); return res.status(503).json({ error: 'The AI key in Vercel is not valid.' }); }
    if (e instanceof Anthropic.BadRequestError) { console.error('[ai-fill]', e.message); return res.status(400).json({ error: 'The AI could not read this. Try a clearer photo or paste the text.' }); }
    if (e instanceof Anthropic.APIError) { console.error('[ai-fill]', e.status, e.message); return res.status(502).json({ error: 'The AI service is busy. Try again.' }); }
    console.error('[ai-fill]', e.message);
    return res.status(502).json({ error: 'Could not reach the AI service. Try again.' });
  }
}
