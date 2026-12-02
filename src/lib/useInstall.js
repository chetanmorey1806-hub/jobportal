import { useEffect, useState } from 'react';

// "Install app" support. Chrome/Edge/Android give a prompt event; iPhone needs Share → Add to Home Screen.
let saved = null;
const listeners = new Set();
const tell = () => listeners.forEach((fn) => fn());

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); saved = e; tell(); });
  window.addEventListener('appinstalled', () => { saved = null; tell(); });
}

const standalone = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;

export function useInstall() {
  const [, rerender] = useState(0);
  useEffect(() => {
    const fn = () => rerender((n) => n + 1);
    listeners.add(fn);
    return () => listeners.delete(fn);
  }, []);

  const installed = standalone();
  return {
    // can: a real install button works. ios: show the "Share → Add to Home Screen" hint instead.
    can: !installed && Boolean(saved),
    ios: !installed && !saved && isIos(),
    async install() {
      if (!saved) return false;
      saved.prompt();
      const { outcome } = await saved.userChoice;
      saved = null;
      tell();
      return outcome === 'accepted';
    },
  };
}
