import React from 'react';
import {
  MoreVertical,
  Menu,
  ChevronRight,
  Search,
  X,
  Moon,
  EyeOff,
  Eye,
  Maximize2,
  Minimize2,
  MapPin,
} from 'lucide-react';
import { BreadcrumbSegment } from '../utils/strengthCatalogLogic';
import { NavFolderId, WorkspaceViewId } from '../data/navigationTree';
import { buildNearbyStoresMapsUrl } from '../utils/newToolsLogic';
import { AutomotiveBrandMark } from './AutomotiveBrandMark';
import { PWAInstallButton } from './PWAInstallButton';

interface WorkspaceHeaderProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  breadcrumbs: BreadcrumbSegment[];
  onClickBreadcrumb: (segment: BreadcrumbSegment) => void;
  onGoHome: () => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  workshopMode: boolean;
  onToggleWorkshopMode: () => void;
  presentationMode: boolean;
  onTogglePresentationMode: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

export const WorkspaceHeader: React.FC<WorkspaceHeaderProps> = ({
  sidebarOpen,
  onToggleSidebar,
  breadcrumbs,
  onClickBreadcrumb,
  onGoHome,
  searchQuery,
  onSearchChange,
  workshopMode,
  onToggleWorkshopMode,
  presentationMode,
  onTogglePresentationMode,
  isFullscreen,
  onToggleFullscreen,
}) => {
  return (
    <header
      className={`sticky top-0 z-40 border-b border-[#27272a] backdrop-blur-md transition-colors ${
        workshopMode ? 'bg-black/95' : 'bg-[#09090b]/95'
      }`}
    >
      <div className="h-14 px-3 sm:px-4 flex items-center justify-between gap-2 sm:gap-3">
        {/* LEFT: Menu / 3-Dots Toggle + Brand + Live Breadcrumb ("Onde Estou") */}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label={sidebarOpen ? 'Recolher menu lateral' : 'Abrir menu lateral'}
            aria-expanded={sidebarOpen}
            data-testid="sidebar-toggle-btn"
            title={sidebarOpen ? 'Recolher menu lateral' : 'Abrir menu lateral'}
            className={`inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg border transition-colors cursor-pointer shrink-0 ${
              sidebarOpen
                ? 'bg-blue-600/15 border-blue-500/50 text-blue-300 hover:bg-blue-600/25'
                : 'bg-[#18181b] border-[#27272a] text-zinc-200 hover:border-zinc-600 hover:text-white'
            }`}
          >
            <Menu className="w-4 h-4 shrink-0" />
            <MoreVertical className="w-3.5 h-3.5 -ml-1 text-zinc-400 shrink-0" />
          </button>

          <button
            type="button"
            onClick={onGoHome}
            data-testid="header-brand-btn"
            className="hidden sm:inline-flex items-center gap-2 px-1.5 py-1 rounded-lg hover:bg-zinc-800/60 transition-colors cursor-pointer shrink-0"
          >
            <AutomotiveBrandMark size="sm" />
            <span className="text-sm font-extrabold tracking-tight text-zinc-100 whitespace-nowrap">
              Edu{' '}
              <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
                Estética Automotiva
              </span>
            </span>
          </button>

          <span
            aria-hidden="true"
            className="hidden sm:inline-block h-4 w-px bg-zinc-800 shrink-0"
          />

          {/* Live "Onde Estou" Breadcrumb Trail */}
          <nav
            aria-label="Onde estou no aplicativo"
            data-testid="workspace-breadcrumb"
            className="flex items-center gap-1 text-xs sm:text-[13px] min-w-0 overflow-x-auto no-scrollbar py-1"
          >
            {breadcrumbs.map((seg, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              const isClickable = !isLast && (seg.folderId || seg.viewId);
              return (
                <React.Fragment key={`${seg.label}-${idx}`}>
                  {idx > 0 && (
                    <ChevronRight
                      aria-hidden="true"
                      className="w-3.5 h-3.5 text-zinc-600 shrink-0"
                    />
                  )}
                  {isClickable ? (
                    <button
                      type="button"
                      onClick={() => onClickBreadcrumb(seg)}
                      className="text-zinc-400 hover:text-zinc-100 font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {seg.label}
                    </button>
                  ) : (
                    <span
                      className={`whitespace-nowrap truncate ${
                        isLast
                          ? 'text-zinc-100 font-bold'
                          : 'text-zinc-400 font-medium'
                      }`}
                    >
                      {seg.label}
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </nav>
        </div>

        {/* RIGHT: Compact Spotlight Search + Quick Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div className="relative w-32 sm:w-52 xl:w-64">
            <Search
              aria-hidden="true"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400 pointer-events-none"
            />
            <input
              id="spotlight-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              aria-label="Buscar produto, área ou problema"
              placeholder="Buscar chuva ácida, pneu, motor..."
              className={`w-full pl-8 ${
                searchQuery ? 'pr-7' : 'pr-3'
              } py-1.5 rounded-lg bg-[#18181b] border border-[#27272a] focus:border-blue-500 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25 transition-all`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Limpar busca"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-zinc-400 hover:text-zinc-100 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <PWAInstallButton />

          <a
            href={buildNearbyStoresMapsUrl()}
            target="_blank"
            rel="noopener noreferrer"
            title="Onde comprar produtos de estética automotiva perto de mim (Google Maps)"
            data-testid="header-nearby-stores-link"
            className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#18181b] border border-[#27272a] hover:border-emerald-500/60 text-xs font-semibold text-zinc-300 hover:text-emerald-300 transition-colors whitespace-nowrap shrink-0"
          >
            <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Lojas</span>
          </a>

          <button
            type="button"
            onClick={onTogglePresentationMode}
            aria-pressed={presentationMode}
            data-testid="presentation-mode-btn"
            title="Modo Apresentação: oculta anotações pessoais para mostrar o app limpo ao cliente"
            className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              presentationMode
                ? 'bg-emerald-600 text-white border-emerald-500'
                : 'bg-[#18181b] border-[#27272a] text-zinc-300 hover:border-zinc-600 hover:text-zinc-100'
            }`}
          >
            {presentationMode ? (
              <EyeOff className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Eye className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            )}
            <span className="hidden lg:inline">
              {presentationMode ? 'Apresentação ON' : 'Apresentação'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleWorkshopMode}
            aria-pressed={workshopMode}
            title="Alternar Modo Oficina OLED (botões maiores para luvas)"
            className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              workshopMode
                ? 'bg-amber-500 text-zinc-950 border-amber-400'
                : 'bg-[#18181b] border-[#27272a] text-zinc-300 hover:border-zinc-600 hover:text-zinc-100'
            }`}
          >
            <Moon className={`w-3.5 h-3.5 shrink-0 ${workshopMode ? 'fill-zinc-950' : 'text-amber-400'}`} />
            <span>{workshopMode ? 'Oficina ON' : 'Oficina'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-pressed={isFullscreen}
            data-testid="fullscreen-toggle-btn"
            aria-label={isFullscreen ? 'Sair da tela cheia' : 'Ativar tela cheia'}
            title={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia (foco total no conteúdo)'}
            className={`inline-flex items-center justify-center p-1.5 sm:px-2 sm:py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
              isFullscreen
                ? 'bg-blue-600 text-white border-blue-500'
                : 'bg-[#18181b] border-[#27272a] text-zinc-300 hover:border-zinc-600 hover:text-zinc-100'
            }`}
          >
            {isFullscreen ? (
              <Minimize2 className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5 shrink-0" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

export type { NavFolderId, WorkspaceViewId };
