import React from 'react';
import {
  ChevronRight,
  Folder,
  FolderOpen,
  Box,
  Layers,
  BookOpen,
  Droplets,
  Wrench,
  Sparkles,
  ShieldAlert,
  Timer,
  CheckSquare,
  Search,
  PackageCheck,
  Beaker,
  ClipboardCheck,
  Shield,
  Palette,
  BookMarked,
  GraduationCap,
  Camera,
  Flame,
  Lightbulb,
  Grid3X3,
  ShieldPlus,
  Moon,
  X,
  Star,
  Bot,
  ListChecks,
  Scale,
  Sun,
  MessageSquareShare,
  MapPin,
  CalendarDays,
} from 'lucide-react';
import {
  VS_CODE_NAV_TREE,
  NavFolderId,
  WorkspaceViewId,
} from '../data/navigationTree';
import { buildNearbyStoresMapsUrl } from '../utils/newToolsLogic';
import { AutomotiveBrandMark } from './AutomotiveBrandMark';

interface VsCodeSidebarProps {
  isOpen: boolean;
  onCloseMobile: () => void;
  activeView: WorkspaceViewId;
  onSelectView: (viewId: WorkspaceViewId) => void;
  openFolders: Record<NavFolderId, boolean>;
  onToggleFolder: (folderId: NavFolderId) => void;
  workshopMode: boolean;
  onToggleWorkshopMode: () => void;
  washProgressText: string;
  lowStockCount: number;
  timerRunning: boolean;
  timerDisplay: string;
  savedWorkbenchCount?: number;
}

const getFolderAccentClass = (
  accent: 'blue' | 'amber' | 'emerald' | 'rose' | 'violet',
  isOpen: boolean
): string => {
  if (!isOpen) return 'text-zinc-500';
  switch (accent) {
    case 'blue':
      return 'text-blue-400';
    case 'amber':
      return 'text-amber-400';
    case 'emerald':
      return 'text-emerald-400';
    case 'rose':
      return 'text-rose-400';
    case 'violet':
      return 'text-violet-400';
  }
};

const renderLeafIcon = (viewId: WorkspaceViewId, isActive: boolean) => {
  const cls = `w-3.5 h-3.5 shrink-0 transition-colors ${
    isActive ? 'text-blue-400' : 'text-zinc-500 group-hover:text-zinc-300'
  }`;

  if (viewId.startsWith('topic:')) {
    return <Droplets className={cls} />;
  }

  switch (viewId) {
    case 'customer-history':
      return <CalendarDays className={cls} />;
    case 'car-map':
      return <Box className={cls} />;
    case 'minha-bancada':
      return <Star className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-amber-400 fill-amber-400' : 'text-amber-400/80'}`} />;
    case 'ai-assistant':
      return <Bot className={cls} />;
    case 'guided-flow':
      return <ListChecks className={cls} />;
    case 'product-comparator':
      return <Scale className={cls} />;
    case 'inspection-light':
      return <Sun className={cls} />;
    case 'post-service-emergency':
      return <MessageSquareShare className={cls} />;
    case 'all-procedures':
      return <Layers className={cls} />;
    case 'products':
      return <BookOpen className={cls} />;
    case 'pro-techniques':
      return <Lightbulb className={cls} />;
    case 'surface-matrix':
      return <Grid3X3 className={cls} />;
    case 'safety-timer':
      return <Timer className={cls} />;
    case 'epi-safety':
      return <ShieldPlus className={cls} />;
    case 'wash-order':
      return <CheckSquare className={cls} />;
    case 'stain-finder':
      return <Search className={cls} />;
    case 'inventory':
      return <PackageCheck className={cls} />;
    case 'calculator':
      return <Beaker className={cls} />;
    case 'damage-inspection':
      return <ClipboardCheck className={cls} />;
    case 'combo-simulator':
      return <Sparkles className={cls} />;
    case 'protection-selector':
      return <Shield className={cls} />;
    case 'tools-guide':
      return <Palette className={cls} />;
    case 'glossary':
      return <BookMarked className={cls} />;
    case 'quiz':
      return <GraduationCap className={cls} />;
    case 'pro-catalog':
      return <Flame className={cls} />;
    case 'real-gallery':
      return <Camera className={cls} />;
    default:
      return <Wrench className={cls} />;
  }
};

export const VsCodeSidebar: React.FC<VsCodeSidebarProps> = ({
  isOpen,
  onCloseMobile,
  activeView,
  onSelectView,
  openFolders,
  onToggleFolder,
  workshopMode,
  onToggleWorkshopMode,
  washProgressText,
  lowStockCount,
  timerRunning,
  timerDisplay,
  savedWorkbenchCount = 0,
}) => {
  const sidebarSurface = workshopMode
    ? 'bg-black border-zinc-800'
    : 'bg-[#101014] border-[#27272a]';

  const renderSidebarInner = () => (
    <div className="flex flex-col h-full w-[276px] select-none">
      {/* Modern Automotive Brand Header */}
      <div className="flex items-center justify-between gap-2 px-3.5 py-3 border-b border-[#27272a]/90 bg-gradient-to-r from-blue-950/30 via-[#101014] to-transparent shrink-0">
        <button
          type="button"
          onClick={() => {
            onSelectView('car-map');
            onCloseMobile();
          }}
          data-testid="sidebar-brand-header"
          className="flex items-center gap-2.5 min-w-0 text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg"
        >
          <AutomotiveBrandMark size="md" />
          <div className="min-w-0 leading-tight">
            <div className="text-[14px] font-extrabold tracking-tight text-zinc-50 truncate group-hover:text-white transition-colors">
              Edu{' '}
              <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
                Estética
              </span>
            </div>
            <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-zinc-400 truncate mt-0.5">
              Automotiva
            </div>
          </div>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Fechar menu lateral"
          className="lg:hidden p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* VS Code Animated Folder Tree */}
      <nav
        aria-label="Árvore de Pastas Edu Estética Automotiva"
        className="flex-1 overflow-y-auto px-2 py-3 space-y-1"
      >
        {VS_CODE_NAV_TREE.map((folder) => {
          const expanded = !!openFolders[folder.id];
          const hasActiveChild = folder.items.some((item) => item.id === activeView);

          return (
            <div key={folder.id} className="rounded-lg">
              {/* Parent Folder Row */}
              <button
                type="button"
                onClick={() => onToggleFolder(folder.id)}
                aria-expanded={expanded}
                data-testid={`folder-toggle-${folder.id}`}
                className={`w-full flex items-center gap-2 px-2 ${
                  workshopMode ? 'py-2.5 text-sm' : 'py-2 text-[13px]'
                } rounded-lg font-bold transition-colors cursor-pointer text-left ${
                  hasActiveChild
                    ? 'text-zinc-100 hover:bg-zinc-800/70'
                    : 'text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800/50'
                }`}
              >
                <ChevronRight
                  aria-hidden="true"
                  className={`w-4 h-4 text-zinc-500 shrink-0 transition-transform duration-200 ease-out ${
                    expanded ? 'rotate-90 text-zinc-300' : 'rotate-0'
                  }`}
                />
                {expanded ? (
                  <FolderOpen
                    aria-hidden="true"
                    className={`w-4 h-4 shrink-0 transition-colors ${getFolderAccentClass(
                      folder.accentColor,
                      true
                    )}`}
                  />
                ) : (
                  <Folder
                    aria-hidden="true"
                    className={`w-4 h-4 shrink-0 transition-colors ${getFolderAccentClass(
                      folder.accentColor,
                      hasActiveChild
                    )}`}
                  />
                )}
                <span className="truncate flex-1">{folder.label}</span>
                <span className="text-[11px] font-mono text-zinc-500 tabular-nums shrink-0">
                  {folder.items.length}
                </span>
              </button>

              {/* Smooth Accordion Children */}
              <div
                className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                  expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="ml-[18px] pl-2.5 border-l border-zinc-800/90 py-1 space-y-0.5">
                    {folder.items.map((item) => {
                      const isActive = activeView === item.id;
                      let rightMeta = item.shortHint;
                      if (item.id === 'minha-bancada' && savedWorkbenchCount > 0) {
                        rightMeta = `${savedWorkbenchCount}`;
                      }
                      if (item.id === 'wash-order') rightMeta = washProgressText;
                      if (item.id === 'inventory' && lowStockCount > 0) {
                        rightMeta = `${lowStockCount} baixo`;
                      }
                      if (item.id === 'safety-timer' && timerRunning) {
                        rightMeta = timerDisplay;
                      }

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            onSelectView(item.id);
                            onCloseMobile();
                          }}
                          aria-current={isActive ? 'page' : undefined}
                          data-testid={`nav-item-${item.id}`}
                          className={`group w-full flex items-center gap-2 px-2.5 ${
                            workshopMode ? 'py-2.5 text-[13px]' : 'py-1.5 text-[12.5px]'
                          } rounded-md text-left transition-all cursor-pointer ${
                            isActive
                              ? 'bg-blue-600/20 text-blue-200 font-semibold border-l-2 border-blue-500 -ml-[1px]'
                              : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/60'
                          }`}
                        >
                          {renderLeafIcon(item.id, isActive)}
                          <span className="truncate flex-1">{item.label}</span>
                          {rightMeta && (
                            <span
                              className={`text-[10px] font-mono tabular-nums shrink-0 ${
                                item.id === 'safety-timer' && timerRunning
                                  ? 'text-amber-400 font-bold'
                                  : item.id === 'inventory' && lowStockCount > 0
                                  ? 'text-amber-400'
                                  : isActive
                                  ? 'text-blue-300'
                                  : 'text-zinc-500'
                              }`}
                            >
                              {rightMeta}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </nav>

      {/* Sidebar Footer: Onde Comprar + Modo Oficina OLED Toggle + Quick Safety Legend */}
      <div className="p-3 border-t border-[#27272a]/80 space-y-2 shrink-0">
        <a
          href={buildNearbyStoresMapsUrl()}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="sidebar-nearby-stores-link"
          className={`w-full inline-flex items-center justify-center gap-2 px-3 ${
            workshopMode ? 'py-2.5 text-xs' : 'py-2 text-xs'
          } rounded-lg bg-[#18181b] border border-[#27272a] hover:border-emerald-500/60 text-zinc-200 hover:text-emerald-300 font-bold transition-colors`}
        >
          <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span className="truncate">Onde Comprar Perto de Mim</span>
        </a>

        <button
          type="button"
          onClick={onToggleWorkshopMode}
          aria-pressed={workshopMode}
          className={`w-full inline-flex items-center justify-center gap-2 px-3 ${
            workshopMode ? 'py-3 text-xs' : 'py-2 text-xs'
          } rounded-lg border font-bold transition-colors cursor-pointer ${
            workshopMode
              ? 'bg-amber-500 text-zinc-950 border-amber-400'
              : 'bg-[#18181b] border-[#27272a] text-zinc-300 hover:border-zinc-600 hover:text-zinc-100'
          }`}
        >
          <Moon className={`w-3.5 h-3.5 shrink-0 ${workshopMode ? 'fill-zinc-950' : 'text-amber-400'}`} />
          <span className="truncate">
            {workshopMode ? 'Modo Oficina OLED: ON' : 'Modo Oficina (Luvas)'}
          </span>
        </button>

        <div className="flex items-center justify-center gap-1.5 text-[10.5px] text-zinc-400 whitespace-nowrap">
          <ShieldAlert className="w-3 h-3 text-zinc-500 shrink-0" />
          <span className="font-mono">🟢 Fraco · 🟡 Médio · 🔴 Forte</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Collapsible Left Sidebar */}
      <aside
        aria-label="Menu Lateral Estilo Explorador"
        data-testid="desktop-sidebar"
        data-open={isOpen ? 'true' : 'false'}
        className={`hidden lg:block shrink-0 border-r overflow-hidden transition-[width,opacity] duration-250 ease-out sticky top-14 h-[calc(100vh-3.5rem)] ${sidebarSurface} ${
          isOpen ? 'w-[276px] opacity-100' : 'w-0 opacity-0 border-r-0 pointer-events-none'
        }`}
      >
        {renderSidebarInner()}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      <div
        className={`lg:hidden fixed inset-0 z-50 transition-opacity duration-200 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!isOpen}
      >
        <div
          onClick={onCloseMobile}
          className="absolute inset-0 bg-black/75 backdrop-blur-[2px]"
        />
        <aside
          aria-label="Menu Lateral Mobile"
          data-testid="mobile-sidebar"
          className={`relative z-10 h-full w-[276px] max-w-[85vw] border-r shadow-2xl transition-transform duration-250 ease-out ${sidebarSurface} ${
            isOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {renderSidebarInner()}
        </aside>
      </div>
    </>
  );
};
