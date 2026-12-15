import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AppProviders } from './modules/app';
import './modules/infra/i18n';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProviders />
  </StrictMode>,
);
