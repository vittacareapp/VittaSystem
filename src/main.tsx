import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { errorLogger } from './utils/errorLogger';

// Ativar error logging em desenvolvimento
if (import.meta.env.DEV) {
  errorLogger.startCapture('00000000-0000-0000-0000-000000000001');
  console.log('🔍 ErrorLogger ativado - capturando todos os erros do sistema');
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
