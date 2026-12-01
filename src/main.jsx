import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource-variable/noto-sans';
import '@fontsource-variable/bricolage-grotesque';
import './styles.css';
import './app.css';
import App from './App';
import { JobsProvider } from './context/JobsContext';
import { AuthProvider } from './context/AuthContext';

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthProvider>
      <JobsProvider><App /></JobsProvider>
    </AuthProvider>
  </BrowserRouter>,
);
