import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { WORDS } from './data/words';

// English / Marathi switch. t('key') falls back to English, then to the key itself.
// t('key', { n: 3 }) fills {n} in the text.
const Ctx = createContext(null);
const KEY = 'jk-lang';

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try { return localStorage.getItem(KEY) === 'mr' ? 'mr' : 'en'; } catch { return 'en'; }
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    try { localStorage.setItem(KEY, lang); } catch { /* private mode */ }
  }, [lang]);

  const t = useCallback((key, vars) => {
    let s = WORDS[lang][key] ?? WORDS.en[key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
    return s;
  }, [lang]);

  // For data that carries both languages: { en: '...', mr: '...' }
  const pick = useCallback((pair) => (pair && typeof pair === 'object' ? pair[lang] ?? pair.en : pair), [lang]);

  const value = useMemo(() => ({ lang, setLang: setLangState, toggle: () => setLangState((l) => (l === 'en' ? 'mr' : 'en')), t, pick }), [lang, t, pick]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);
