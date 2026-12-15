import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { purgeLegacyBooksLocalStorage } from './utils/safeStorage.ts';
import { purgeExpiredChapterUnlocks } from './services/adService.ts';
import './index.css';

purgeLegacyBooksLocalStorage();
purgeExpiredChapterUnlocks();

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
