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
} from 'lucide-react';
import {
  VS_CODE_NAV_TREE,
  NavFolderId,
  WorkspaceViewId,
} from '../data/navigationTree';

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
    case 'car-map':
      return <Box className={cls} />;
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
}) => {
  const sidebarSurface = workshopMode
    ? 'bg-black border-zinc-800'
    : 'bg-[#101014] border-[#27272a]';

  const renderSidebarInner = () => (
    <div className="flex flex-col h-full w-[276px] select-none">
      {/* Explorer Header */}
      <div className="flex items-center justify-between px-4 h-12 border-b border-[#27272a]/80 shrink-0">
        <span className="text-[11px] font-bold tracking-[0.14em] uppercase text-zinc-400">
          Explorador · TOP Detail
        </span>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Fechar menu lateral"
          className="lg:hidden p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* VS Code Animated Folder Tree */}
      <nav
        aria-label="Árvore de Pastas TOP Detail"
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

      {/* Sidebar Footer: Modo Oficina OLED Toggle + Quick Safety Legend */}
      <div className="p-3 border-t border-[#27272a]/80 space-y-2.5 shrink-0">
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
