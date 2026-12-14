import React from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Keep installed Chrome PWA service workers fresh so API fixes apply immediately
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  let swRegistration: ServiceWorkerRegistration | undefined;
  registerSW({
    immediate: true,
    onRegisteredSW(_swUrl, registration) {
      swRegistration = registration;
    },
  });

  const checkSwUpdate = () => {
    swRegistration?.update().catch(() => {
      // ignore offline update check errors
    });
  };

  window.addEventListener('online', checkSwUpdate);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      checkSwUpdate();
    }
  });
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, errorMessage: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Erro inesperado na tela.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('[AppErrorBoundary]', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#09090b] text-zinc-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl bg-[#141418] border border-red-500/40 p-6 space-y-4 text-center">
            <h1 className="text-lg font-extrabold text-white">
              Ops! Ocorreu um imprevisto na tela
            </h1>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Seus produtos e anotações continuam salvos. Clique abaixo para voltar ao Edu Estética Automotiva.
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, errorMessage: '' })}
              className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-bold text-white cursor-pointer"
            >
              Voltar para o aplicativo
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>
);

