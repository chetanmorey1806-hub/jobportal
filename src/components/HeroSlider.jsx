import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, BadgeCheck, BellRing, BookOpenCheck, BriefcaseBusiness, Building2, CalendarCheck2, ChevronLeft, ChevronRight,
  FileText, GraduationCap, Landmark, MessagesSquare, Rocket, ScrollText, Sparkles, Target, Trophy } from 'lucide-react';

// Each slide: theme, headline, text, button, and the icons drawn on the right.
const SLIDES = [
  { tone: 'ocean', tag: 'Jobs', title: 'Your first job starts here', text: 'Fresh openings from real companies, every day. Apply free, as many as you like.',
    cta: ['Find jobs', '/jobs'], main: BriefcaseBusiness, orbit: [Rocket, BadgeCheck, Building2] },
  { tone: 'emerald', tag: 'Government jobs', title: 'Never miss a sarkari bharti', text: 'MPSC, Police Bharti, SSC, Railway, Bank and more, with eligibility and official links.',
    cta: ['See govt jobs', '/govt-jobs'], main: Landmark, orbit: [BellRing, ScrollText, Award] },
  { tone: 'sunset', tag: 'Resume builder', title: 'A professional resume in 5 minutes', text: 'Fill a simple form and download a clean PDF that companies like to read.',
    cta: ['Build my resume', '/resume'], main: FileText, orbit: [Sparkles, GraduationCap, BadgeCheck] },
  { tone: 'violet', tag: 'Interview prep', title: 'Walk into every interview ready', text: 'Common questions, quizzes and a mock interview. Track every interview date too.',
    cta: ['Start preparing', '/prepare'], main: Target, orbit: [MessagesSquare, BookOpenCheck, Trophy] },
  { tone: 'navy', tag: 'Track', title: 'All your interviews in one place', text: 'Today and the next 7 days at a glance, with reminders in your calendar.',
    cta: ['My interviews', '/interviews'], main: CalendarCheck2, orbit: [BellRing, Sparkles, BadgeCheck] },
];
const EVERY = 5500;
const still = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export default function HeroSlider() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const touch = useRef(null);
  const n = SLIDES.length;
  const go = useCallback((to) => setI((to + n) % n), [n]);

  useEffect(() => {
    if (paused || still()) return undefined;
    const t = setTimeout(() => go(i + 1), EVERY);
    return () => clearTimeout(t);
  }, [i, paused, go]);

  // Pause while the tab is hidden.
  useEffect(() => {
    const vis = () => setPaused(document.hidden);
    document.addEventListener('visibilitychange', vis);
    return () => document.removeEventListener('visibilitychange', vis);
  }, []);

  const start = (e) => { touch.current = e.touches[0].clientX; setPaused(true); };
  const end = (e) => {
    const dx = e.changedTouches[0].clientX - (touch.current ?? 0);
    if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1));
    touch.current = null;
    setPaused(false);
  };

  return (
    <section className="slider" aria-roledescription="carousel" aria-label="What you can do on JobNexa24"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)} onTouchStart={start} onTouchEnd={end}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); }}>
      <div className="slider-track" style={{ '--i': i }}>
        {SLIDES.map((s, k) => {
          const Main = s.main;
          return (
            <article key={s.tag} className={`slide tone-${s.tone} ${k === i ? 'on' : ''}`} aria-roledescription="slide"
              aria-label={`${k + 1} of ${n}`} aria-hidden={k !== i} inert={k !== i}>
              <div className="slide-copy">
                <span className="slide-tag">{s.tag}</span>
                <h2>{s.title}</h2>
                <p>{s.text}</p>
                <Link className="slide-cta" to={s.cta[1]}>{s.cta[0]}<ArrowRight size={18} /></Link>
              </div>
              <div className="slide-art" aria-hidden="true">
                <span className="ring r1" /><span className="ring r2" />
                <span className="art-main"><Main size={54} strokeWidth={1.6} /></span>
                {s.orbit.map((Icon, o) => <span key={o} className={`art-orb o${o + 1}`}><Icon size={22} strokeWidth={2} /></span>)}
              </div>
            </article>
          );
        })}
      </div>
      <button type="button" className="slider-arrow prev" aria-label="Previous slide" onClick={() => go(i - 1)}><ChevronLeft size={22} /></button>
      <button type="button" className="slider-arrow next" aria-label="Next slide" onClick={() => go(i + 1)}><ChevronRight size={22} /></button>
      <div className="slider-dots" role="group" aria-label="Choose slide">
        {SLIDES.map((s, k) => (
          <button key={s.tag} type="button" aria-label={`Slide ${k + 1}: ${s.tag}`} aria-current={k === i || undefined}
            className={k === i ? `on ${paused ? 'paused' : ''}` : ''} style={{ '--every': `${EVERY}ms` }} onClick={() => go(k)}>
            <i />
          </button>
        ))}
      </div>
    </section>
  );
}
