import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';

// Light / dark switch. The choice is saved; index.html applies it before the page paints.
const read = () => document.documentElement.dataset.theme === 'dark';

export default function ThemeToggle() {
  const [dark, setDark] = useState(read);
  const flip = () => {
    const next = !dark;
    const root = document.documentElement;
    root.classList.add('theme-fade');
    if (next) root.dataset.theme = 'dark';
    else delete root.dataset.theme;
    try { localStorage.setItem('jn-theme', next ? 'dark' : 'light'); } catch { /* private mode */ }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next ? '#0a0f1f' : '#ffffff');
    setTimeout(() => root.classList.remove('theme-fade'), 400);
    setDark(next);
  };
  return (
    <button type="button" className="theme-btn" onClick={flip} aria-pressed={dark}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Light mode' : 'Dark mode'}>
      {dark ? <Sun key="sun" size={19} strokeWidth={2.2} /> : <Moon key="moon" size={19} strokeWidth={2.2} />}
    </button>
  );
}
