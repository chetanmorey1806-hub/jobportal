// How well a job fits a student's profile, 0–100. A rough guide, not a promise:
// skills 50, place 20, experience 20, education 10. Returns null when the profile has no skills yet.
const words = (s = '') => s.toLowerCase().split(/[,;/|\n]+/).map((w) => w.trim()).filter((w) => w.length >= 2);
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function matchScore(job, user) {
  if (!job || !user || user.role === 'employer') return null;
  const skills = [...new Set(words(user.skills))];
  if (!skills.length) return null;

  const hay = `${job.title} ${job.category || ''} ${job.skills || ''}`.toLowerCase();
  const hits = skills.filter((s) => new RegExp(`(^|[^a-z0-9+#])${escape(s)}($|[^a-z0-9+#])`).test(hay)).length;
  const skill = Math.min(1, hits / Math.min(3, skills.length)) * 50;

  const place = `${job.place || job.city || ''} ${job.mode || ''}`.toLowerCase();
  const city = user.city?.trim().toLowerCase();
  const where = /remote/.test(place) || (city && place.includes(city)) ? 20 : city ? 0 : 10;

  const yearsOut = /^\d{4}$/.test(user.passoutYear || '') ? Math.max(0, new Date().getFullYear() - Number(user.passoutYear)) : 0;
  const need = job.minExp;
  const exp = need == null ? 14 : need <= yearsOut ? 20 : need <= yearsOut + 1 ? 10 : 0;

  const q = user.qualification?.toLowerCase();
  const edu = !job.qualification ? 10 : q && job.qualification.toLowerCase().includes(q) ? 10 : 3;

  return Math.round((skill + where + exp + edu) / 5) * 5;
}
