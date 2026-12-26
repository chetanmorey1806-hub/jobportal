import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';

// Light / dark switch. The choice is saved; index.html applies it before the page paints.
const read = () => document.documentElement.dataset.theme === 'dark';

export default function ThemeToggle() {
  const [dark, setDark] = useState(read);
  const flip = () => {
    const next = !dark;
    const root = document.documentElement;
    // Switch at once: no fade. A fade made slower phones wait before the colours changed.
    if (next) root.dataset.theme = 'dark';
    else delete root.dataset.theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next ? '#0a0f1f' : '#ffffff');
    try { localStorage.setItem('jn-theme', next ? 'dark' : 'light'); } catch { /* private mode */ }
    setDark(next);
  };
  return (
    <button type="button" className="theme-btn" onClick={flip} aria-pressed={dark}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Light mode' : 'Dark mode'}>
      {dark ? <Sun key="sun" size={19} strokeWidth={2.2} /> : <Moon key="moon" size={19} strokeWidth={2.2} />}
    </button>
  );
}
