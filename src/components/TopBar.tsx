import React from 'react';

export type ActiveToolTab =
  | 'car-map'
  | 'minha-bancada'
  | 'ai-assistant'
  | 'guided-flow'
  | 'product-comparator'
  | 'inspection-light'
  | 'post-service-emergency'
  | 'damage-inspection'
  | 'wash-order'
  | 'safety-timer'
  | 'calculator'
  | 'pro-techniques'
  | 'stain-finder'
  | 'combo-simulator'
  | 'protection-selector'
  | 'surface-matrix'
  | 'products'
  | 'pro-catalog'
  | 'inventory'
  | 'tools-guide'
  | 'epi-safety'
  | 'glossary'
  | 'quiz'
  | 'real-gallery'
  | null;

interface TopBarProps {
  activeTool: ActiveToolTab;
  onSelectTool: (tool: ActiveToolTab) => void;
  workshopMode: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeTool,
  onSelectTool,
  workshopMode,
}) => {
  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, tool: ActiveToolTab) => {
    e.preventDefault();
    if (tool === null) {
      onSelectTool(null);
      const gridEl = document.getElementById('procedimentos-grid');
      if (gridEl) {
        gridEl.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }
    onSelectTool(activeTool === tool ? null : tool);
  };

  return (
    <header
      className={`sticky top-0 z-40 flex items-center justify-between gap-8 px-4 sm:px-8 py-3.5 backdrop-blur-md border-b border-[#27272a] ${
        workshopMode ? 'bg-black/95' : 'bg-[#09090b]/90'
      }`}
    >
      {/* Zone 1: Single text element wordmark */}
      <a
        href="#top"
        onClick={(e) => {
          e.preventDefault();
          onSelectTool(null);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        className="text-lg font-extrabold tracking-tight text-zinc-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
      >
        TOP Detail
      </a>

      {/* Zone 2: 5 clean single-line text navigation links */}
      <nav
        aria-label="Navegação Principal"
        className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-400"
      >
        <a
          href="#procedimentos-grid"
          onClick={(e) => handleNavClick(e, null)}
          className={`hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0 ${
            activeTool === null
              ? 'text-zinc-100 underline underline-offset-8 decoration-blue-500 decoration-2'
              : ''
          }`}
        >
          Procedimentos
        </a>
        <a
          href="#mapa-carro"
          onClick={(e) => handleNavClick(e, 'car-map')}
          className={`hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0 ${
            activeTool === 'car-map'
              ? 'text-blue-400 underline underline-offset-8 decoration-blue-500 decoration-2'
              : ''
          }`}
        >
          Mapa do Carro
        </a>
        <a
          href="#ordem-lavagem"
          onClick={(e) => handleNavClick(e, 'wash-order')}
          className={`hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0 ${
            activeTool === 'wash-order'
              ? 'text-blue-400 underline underline-offset-8 decoration-blue-500 decoration-2'
              : ''
          }`}
        >
          Checklist
        </a>
        <a
          href="#seguranca-cronometro"
          onClick={(e) => handleNavClick(e, 'safety-timer')}
          className={`hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0 ${
            activeTool === 'safety-timer'
              ? 'text-amber-400 underline underline-offset-8 decoration-amber-500 decoration-2'
              : ''
          }`}
        >
          Cronômetro
        </a>
        <a
          href="#estoque"
          onClick={(e) => handleNavClick(e, 'inventory')}
          className={`hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0 ${
            activeTool === 'inventory'
              ? 'text-blue-400 underline underline-offset-8 decoration-blue-500 decoration-2'
              : ''
          }`}
        >
          Estoque
        </a>
      </nav>

      {/* Zone 3: 1 primary action */}
      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={() => onSelectTool(activeTool === 'calculator' ? null : 'calculator')}
          className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          Calcular Diluição
        </button>
      </div>
    </header>
  );
};
