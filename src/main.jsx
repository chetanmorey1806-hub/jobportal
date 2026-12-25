import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource-variable/noto-sans';
import '@fontsource-variable/bricolage-grotesque';
import './styles.css';
import './app.css';
import './theme.css';
import App from './App';
import { JobsProvider } from './context/JobsContext';
import { AuthProvider } from './context/AuthContext';
import { LangProvider } from './i18n';
// After App so it also wins over component styles (auth.css, nav.css).
import './polish.css';
import './employer.css';
import './ui.css';
import './reviews.css';
import './notifications.css';
import './reports.css';
import './experiences.css';
import './legal.css';
import './motion.css';
import './tools.css';
import './flair.css';
import './dark.css';
import { installMotion } from './lib/motion';

installMotion();

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <LangProvider>
      <AuthProvider>
        <JobsProvider><App /></JobsProvider>
      </AuthProvider>
    </LangProvider>
  </BrowserRouter>,
);

// Installable app (PWA). Only in the built site: in dev the worker would serve stale files.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}
