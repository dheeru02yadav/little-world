import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import './i18n/fonts';
import App from './App';
import { StoreProvider } from './store/store';
import { I18nProvider } from './i18n/I18nProvider';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || '/'}>
      <StoreProvider>
        <I18nProvider>
          <App />
        </I18nProvider>
      </StoreProvider>
    </BrowserRouter>
  </StrictMode>,
);
