import { createContext, useCallback, useContext, useMemo } from 'react';
import { WORDS } from './data/words';

// All interface text lives in data/words.js. t('key', { n: 3 }) fills {n}.
// English only for now; another language can be added there later.
const Ctx = createContext(null);

export function LangProvider({ children }) {
  const t = useCallback((key, vars) => {
    let s = WORDS.en[key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
    return s;
  }, []);
  // For data that carries several languages: { en: '...', mr: '...' }
  const pick = useCallback((pair) => (pair && typeof pair === 'object' ? pair.en : pair), []);
  const value = useMemo(() => ({ lang: 'en', t, pick }), [t, pick]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);
