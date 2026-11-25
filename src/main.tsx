import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { registerSW } from 'virtual:pwa-register';

// Register PWA service worker for offline support and asset caching
registerSW({
  immediate: true,
  onNeedRefresh() {
    console.log('[EcoFeira PWA] Nova versão disponível.');
  },
  onOfflineReady() {
    console.log('[EcoFeira PWA] Aplicativo pronto para funcionar offline.');
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
