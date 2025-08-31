import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Sprint 0: Inicializar logging e error tracking
import { logger } from './lib/logger';
import { initializeErrorTracking } from './lib/errorTracking';
import { checkDependencies } from './lib/config';

// Função de inicialização da aplicação
async function initializeApp() {
  try {
    // 1. Inicializar error tracking
    initializeErrorTracking();
    
    // 2. Verificar dependências
    const dependencies = checkDependencies();
    if (!dependencies.ready) {
      logger.error('Dependencies not ready', new Error(`Missing: ${dependencies.missing.join(', ')}`));
      console.error('❌ Missing dependencies:', dependencies.missing);
    }
    
    // 3. Log startup
    logger.info('VittaSystem MVP starting up', {
      version: import.meta.env.VITE_APP_VERSION || '2.1.0-mvp',
      environment: import.meta.env.NODE_ENV || 'development',
      component: 'App'
    });
    
    // 4. Render aplicação
    createRoot(document.getElementById('root')!).render(
      <StrictMode>
        <App />
      </StrictMode>
    );
    
    logger.info('VittaSystem MVP initialized successfully');
    
  } catch (error) {
    logger.error('Failed to initialize VittaSystem MVP', error as Error);
    
    // Fallback error UI
    const root = document.getElementById('root')!;
    root.innerHTML = `
      <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; padding: 20px; text-align: center; font-family: Arial, sans-serif;">
        <div style="color: #ef4444; font-size: 3rem; margin-bottom: 1rem;">⚠️</div>
        <h1 style="color: #1f2937; margin-bottom: 1rem;">Erro de Inicialização</h1>
        <p style="color: #6b7280; margin-bottom: 2rem;">
          Falha ao inicializar o VittaSystem. Verifique a configuração e tente novamente.
        </p>
        <button 
          onclick="location.reload()" 
          style="background: #3b82f6; color: white; padding: 0.5rem 1rem; border: none; border-radius: 0.375rem; cursor: pointer;"
        >
          Tentar Novamente
        </button>
      </div>
    `;
  }
}

// Inicializar aplicação
initializeApp();
