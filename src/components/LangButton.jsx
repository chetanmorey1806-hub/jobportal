import { Languages } from 'lucide-react';
import { useLang } from '../i18n';

// Shows the language you can switch to, written in that language.
export default function LangButton({ className = 'lang-btn' }) {
  const { lang, toggle, t } = useLang();
  return (
    <button type="button" className={className} onClick={toggle} aria-label={t('lang.switch')}>
      <Languages size={17} /><span lang={lang === 'en' ? 'mr' : 'en'}>{lang === 'en' ? 'मराठी' : 'English'}</span>
    </button>
  );
}
