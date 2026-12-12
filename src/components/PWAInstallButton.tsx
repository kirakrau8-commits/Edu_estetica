import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Share, MoreVertical, X, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { resolveAssetPath } from '../utils/assetPath';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        data-testid="pwa-install-btn"
        title="Instalar Edu Estética Automotiva na tela inicial do celular"
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-blue-600/15 border border-blue-500/40 hover:bg-blue-600/25 hover:border-blue-400/60 text-xs font-semibold text-blue-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span className="hidden sm:inline">Instalar App</span>
      </button>

      {showGuide &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-install-guide-title"
            data-testid="pwa-install-modal"
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
            onClick={() => setShowGuide(false)}
          >
          <div
            className="w-full max-w-sm rounded-2xl bg-[#121216] border border-[#27272a] p-5 shadow-2xl text-zinc-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={resolveAssetPath('/apple-touch-icon.png')}
                  alt="Ícone do aplicativo Edu Estética Automotiva"
                  className="w-14 h-14 rounded-2xl border border-zinc-700/80 shadow-lg object-cover shrink-0"
                />
                <div>
                  <h3
                    id="pwa-install-guide-title"
                    className="text-base font-bold text-white leading-tight"
                  >
                    Instalar na Tela Inicial
                  </h3>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Edu Estética Automotiva
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Fechar guia de instalação"
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-sm text-zinc-300">
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-600/20 text-xs font-bold text-blue-300 shrink-0">
                    1
                  </span>
                  <span>
                    Toque no botão{' '}
                    <strong className="text-white inline-flex items-center gap-1">
                      Compartilhar <Share className="w-3.5 h-3.5 inline" />
                    </strong>{' '}
                    na barra do Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-600/20 text-xs font-bold text-blue-300 shrink-0">
                    2
                  </span>
                  <span>
                    Role para baixo e toque em{' '}
                    <strong className="text-white">
                      Adicionar à Tela de Início
                    </strong>
                    .
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2.5 text-sm text-zinc-300">
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-600/20 text-xs font-bold text-blue-300 shrink-0">
                    1
                  </span>
                  <span>
                    Abra o menu do navegador{' '}
                    <strong className="text-white inline-flex items-center gap-0.5">
                      <MoreVertical className="w-3.5 h-3.5 inline" /> (3 pontos)
                    </strong>{' '}
                    no canto superior direito.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-600/20 text-xs font-bold text-blue-300 shrink-0">
                    2
                  </span>
                  <span>
                    Toque em{' '}
                    <strong className="text-white inline-flex items-center gap-1">
                      <Smartphone className="w-3.5 h-3.5 inline" /> Instalar
                      aplicativo
                    </strong>{' '}
                    ou <strong className="text-white">Adicionar à tela inicial</strong>.
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full rounded-xl bg-zinc-800 hover:bg-zinc-700 py-2 text-sm font-semibold text-zinc-100 transition-colors cursor-pointer"
            >
              Entendi
            </button>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};
