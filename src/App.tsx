import React, { useState, useEffect, useMemo } from 'react';
import {
  Star,
  RotateCcw,
  ArrowLeft,
  Timer,
  Pause,
  Play,
  ArrowRight,
  Search,
} from 'lucide-react';
import {
  CATEGORIES,
  CategoryId,
  PROCEDURES_DATABASE,
  VONIXX_PRODUCTS_CATALOG,
  WASH_ORDER_STEPS,
  SoilLevel,
} from './data/vonixxDatabase';
import {
  CHEMICAL_TIMER_PRESETS,
  ChemicalTimerPreset,
  StockStatus,
} from './data/workshopData';
import { BrandTierId } from './data/brandComparisonData';
import {
  VS_CODE_NAV_TREE,
  NavFolderId,
  WorkspaceViewId,
} from './data/navigationTree';
import { STRENGTH_LEVELS, StrengthLevel } from './data/strengthCatalogData';
import {
  filterProcedures,
  detectRecommendedSoilLevelForQuery,
  calculateWashProgress,
} from './utils/detailingLogic';
import { formatTimerSeconds } from './utils/workshopLogic';
import {
  BreadcrumbSegment,
  extractTopicIdFromView,
  findNavFolderForView,
  getBreadcrumbPath,
  getStrengthTopicById,
  searchStrengthCatalog,
} from './utils/strengthCatalogLogic';
import { ActiveToolTab } from './components/TopBar';
import { VsCodeSidebar } from './components/VsCodeSidebar';
import { WorkspaceHeader } from './components/WorkspaceHeader';
import { StrengthTopicCatalogView } from './components/StrengthTopicCatalogView';
import { QuickToolsPanel } from './components/QuickToolsPanel';
import { ProcedureCard } from './components/ProcedureCard';
import { ProductPackageImage } from './components/ProductPackageImage';
import { ProductActionLinks } from './components/ProductActionLinks';
import { WorkbenchAiChat } from './components/tools/WorkbenchAiChat';
import { CustomerAppointmentHistory } from './components/tools/CustomerAppointmentHistory';
import { OfflineIndicator } from './components/OfflineIndicator';
import { AddProductAiModal } from './components/AddProductAiModal';
import {
  CustomDetailingProduct,
  mergeUniqueCustomProducts,
} from './utils/customProductsLogic';
import { normalizeSearchText } from './utils/detailingLogic';

const STORAGE_KEYS = {
  FAVORITES: 'top_detail_vonixx_favorites_v1',
  FAVORITE_PRODUCTS: 'top_detail_favorite_products_v1',
  PERSONAL_NOTES: 'top_detail_personal_notes_v1',
  GENERAL_NOTES: 'top_detail_general_notes_v1',
  PRESENTATION_MODE: 'top_detail_presentation_mode_v1',
  WASH_STEPS: 'top_detail_vonixx_wash_steps_v1',
  SOIL_LEVELS: 'top_detail_vonixx_soil_levels_v1',
  WORKSHOP_MODE: 'top_detail_workshop_mode_v1',
  INVENTORY_STOCK: 'top_detail_inventory_stock_v1',
  INVENTORY_PURCHASES: 'top_detail_inventory_purchases_v1',
  BRAND_TIERS: 'top_detail_brand_tiers_v1',
  CUSTOM_PRODUCTS: 'edu_estetica_custom_products_v1',
};

const getInitialSoilLevels = (): Record<string, SoilLevel> => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SOIL_LEVELS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {
    // ignore storage read error
  }
  const initial: Record<string, SoilLevel> = {};
  for (const proc of PROCEDURES_DATABASE) {
    initial[proc.id] = 'light';
  }
  return initial;
};

const getInitialArray = <T,>(key: string): T[] => {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage read error
  }
  return [];
};

const getInitialStockMap = (): Record<string, StockStatus> => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.INVENTORY_STOCK);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {
    // ignore
  }
  return {};
};

const getInitialBrandTiers = (): Record<string, BrandTierId> => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.BRAND_TIERS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {
    // ignore
  }
  return {};
};

const getInitialOpenFolders = (): Record<NavFolderId, boolean> => {
  const map: Record<NavFolderId, boolean> = {
    'visao-geral': true,
    'exterior-rodas': true,
    'interior-estofados': true,
    'tecnicas-seguranca': false,
    'ferramentas-controle': false,
  };
  for (const folder of VS_CODE_NAV_TREE) {
    map[folder.id] = folder.defaultOpen;
  }
  return map;
};

function playTimerBeep(frequency: number, durationMs: number) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    setTimeout(() => {
      osc.stop();
      ctx.close().catch(() => undefined);
    }, durationMs);
  } catch {
    // ignore audio block
  }
}

const getInitialRecord = (key: string): Record<string, string> => {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {
    // ignore
  }
  return {};
};

const TOOL_VIEW_IDS: ReadonlySet<string> = new Set<Exclude<ActiveToolTab, null>>([
  'car-map',
  'minha-bancada',
  'ai-assistant',
  'guided-flow',
  'product-comparator',
  'inspection-light',
  'post-service-emergency',
  'damage-inspection',
  'wash-order',
  'safety-timer',
  'calculator',
  'pro-techniques',
  'stain-finder',
  'combo-simulator',
  'protection-selector',
  'surface-matrix',
  'products',
  'pro-catalog',
  'inventory',
  'tools-guide',
  'epi-safety',
  'glossary',
  'quiz',
  'real-gallery',
  'headlight-polish',
]);

const getStrengthBadgeMeta = (level: StrengthLevel) => {
  return STRENGTH_LEVELS.find((l) => l.id === level) ?? STRENGTH_LEVELS[0];
};

export default function App() {
  // Primary VS Code Explorer Navigation State
  const [activeView, setActiveView] = useState<WorkspaceViewId>('car-map');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.innerWidth >= 1024;
  });
  const [openFolders, setOpenFolders] = useState<Record<NavFolderId, boolean>>(
    getInitialOpenFolders
  );
  const [topicSubtopics, setTopicSubtopics] = useState<Record<string, string>>({});

  // Search & Procedures View Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('Todos');
  const [onlyFavorites, setOnlyFavorites] = useState<boolean>(false);

  const [workshopMode, setWorkshopMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.WORKSHOP_MODE) === 'true';
    } catch {
      return false;
    }
  });

  const [stockMap, setStockMap] = useState<Record<string, StockStatus>>(() =>
    getInitialStockMap()
  );
  const [purchaseMap, setPurchaseMap] = useState<Record<string, boolean>>(() =>
    getInitialRecord(STORAGE_KEYS.INVENTORY_PURCHASES) as unknown as Record<string, boolean>
  );

  // Live chemical timer state (shared across views)
  const [activeTimerPreset, setActiveTimerPreset] = useState<ChemicalTimerPreset>(
    CHEMICAL_TIMER_PRESETS[0]
  );
  const [timerRemaining, setTimerRemaining] = useState<number>(
    CHEMICAL_TIMER_PRESETS[0].seconds
  );
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [timerSoundEnabled, setTimerSoundEnabled] = useState<boolean>(true);

  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    getInitialArray<string>(STORAGE_KEYS.FAVORITES)
  );
  const [favoriteProductKeys, setFavoriteProductKeys] = useState<string[]>(() =>
    getInitialArray<string>(STORAGE_KEYS.FAVORITE_PRODUCTS)
  );
  const [personalNotes, setPersonalNotes] = useState<Record<string, string>>(() =>
    getInitialRecord(STORAGE_KEYS.PERSONAL_NOTES)
  );
  const [generalNotes, setGeneralNotes] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.GENERAL_NOTES) ?? '';
    } catch {
      return '';
    }
  });
  const [presentationMode, setPresentationMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.PRESENTATION_MODE) === 'true';
    } catch {
      return false;
    }
  });
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [compareKeys, setCompareKeys] = useState<string[]>([]);
  const [completedWashSteps, setCompletedWashSteps] = useState<number[]>(() =>
    getInitialArray<number>(STORAGE_KEYS.WASH_STEPS)
  );
  const [cardSoilLevels, setCardSoilLevels] = useState<Record<string, SoilLevel>>(() =>
    getInitialSoilLevels()
  );
  const [selectedBrandTiers, setSelectedBrandTiers] = useState<
    Record<string, BrandTierId>
  >(() => getInitialBrandTiers());
  const [customProducts, setCustomProducts] = useState<CustomDetailingProduct[]>(() =>
    getInitialArray<CustomDetailingProduct>(STORAGE_KEYS.CUSTOM_PRODUCTS)
  );
  const [addProductModalOpen, setAddProductModalOpen] = useState<boolean>(false);

  // Sync OLED body class for Modo Oficina
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.WORKSHOP_MODE, String(workshopMode));
    } catch {
      // ignore
    }
    if (workshopMode) {
      document.body.classList.add('workshop-oled');
    } else {
      document.body.classList.remove('workshop-oled');
    }
  }, [workshopMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.INVENTORY_STOCK, JSON.stringify(stockMap));
    } catch {
      // ignore
    }
  }, [stockMap]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.INVENTORY_PURCHASES, JSON.stringify(purchaseMap));
    } catch {
      // ignore
    }
  }, [purchaseMap]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favoriteIds));
    } catch {
      // ignore
    }
  }, [favoriteIds]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.WASH_STEPS,
        JSON.stringify(completedWashSteps)
      );
    } catch {
      // ignore
    }
  }, [completedWashSteps]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.SOIL_LEVELS,
        JSON.stringify(cardSoilLevels)
      );
    } catch {
      // ignore
    }
  }, [cardSoilLevels]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.BRAND_TIERS,
        JSON.stringify(selectedBrandTiers)
      );
    } catch {
      // ignore
    }
  }, [selectedBrandTiers]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.FAVORITE_PRODUCTS,
        JSON.stringify(favoriteProductKeys)
      );
    } catch {
      // ignore
    }
  }, [favoriteProductKeys]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.PERSONAL_NOTES,
        JSON.stringify(personalNotes)
      );
    } catch {
      // ignore
    }
  }, [personalNotes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.GENERAL_NOTES, generalNotes);
    } catch {
      // ignore
    }
  }, [generalNotes]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.PRESENTATION_MODE,
        String(presentationMode)
      );
    } catch {
      // ignore
    }
  }, [presentationMode]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.CUSTOM_PRODUCTS,
        JSON.stringify(customProducts)
      );
    } catch {
      // ignore storage quota errors
    }
  }, [customProducts]);

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, [isFullscreen]);

  // Chemical Countdown Timer Interval
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerRemaining((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          if (timerSoundEnabled) {
            playTimerBeep(880, 320);
          }
          return 0;
        }
        const next = prev - 1;
        if (next <= 5 && timerSoundEnabled) {
          playTimerBeep(580, 90);
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, timerSoundEnabled]);

  const handleSelectTimerPreset = (preset: ChemicalTimerPreset) => {
    setTimerRunning(false);
    setActiveTimerPreset(preset);
    setTimerRemaining(preset.seconds);
  };

  const handleQuickStartSeconds = (seconds: number, label: string) => {
    const quickPreset: ChemicalTimerPreset = {
      id: `quick-${seconds}`,
      productName: label,
      seconds,
      phLabel: '⚡ Disparo Rápido',
      riskLevel: seconds <= 40 ? 'critical' : 'high',
      instruction:
        'Cronômetro rápido de bancada ativo. Enxágue a superfície imediatamente antes do alerta sonoro zerar.',
    };
    setActiveTimerPreset(quickPreset);
    setTimerRemaining(seconds);
    setTimerRunning(true);
  };

  const handleToggleTimerRun = () => {
    if (timerRemaining === 0) {
      setTimerRemaining(activeTimerPreset.seconds);
      setTimerRunning(true);
      return;
    }
    setTimerRunning((prev) => !prev);
  };

  const handleResetTimer = () => {
    setTimerRunning(false);
    setTimerRemaining(activeTimerPreset.seconds);
  };

  const handleToggleFavoriteProduct = (productKey: string) => {
    setFavoriteProductKeys((prev) =>
      prev.includes(productKey)
        ? prev.filter((k) => k !== productKey)
        : [...prev, productKey]
    );
  };

  const handleChangePersonalNote = (key: string, note: string) => {
    setPersonalNotes((prev) => ({
      ...prev,
      [key]: note,
    }));
  };

  const handleAddToCompare = (productKey: string) => {
    setCompareKeys((prev) => {
      if (prev.includes(productKey)) return prev;
      if (prev.length >= 3) return [prev[1], prev[2], productKey];
      return [...prev, productKey];
    });
    handleSelectView('product-comparator');
  };

  const handleToggleFullscreen = () => {
    const next = !isFullscreen;
    setIsFullscreen(next);
    if (next) {
      setSidebarOpen(false);
      try {
        if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => undefined);
        }
      } catch {
        // graceful iframe layout fallback
      }
    } else {
      if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
        setSidebarOpen(true);
      }
      try {
        if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => undefined);
        }
      } catch {
        // ignore
      }
    }
  };

  const handleChangeStock = (productId: string, status: StockStatus) => {
    setStockMap((prev) => ({
      ...prev,
      [productId]: status,
    }));
  };

  const handleTogglePurchase = (productId: string) => {
    setPurchaseMap((prev) => ({
      ...prev,
      [productId]: !(prev[productId] ?? false),
    }));
  };

  const handleAddCustomProduct = (product: CustomDetailingProduct) => {
    setCustomProducts((prev) => mergeUniqueCustomProducts(prev, product));
    setStockMap((prev) => ({
      ...prev,
      [product.id]: product.initialStock,
    }));
  };

  const handleDeleteCustomProduct = (productId: string) => {
    setCustomProducts((prev) => prev.filter((item) => item.id !== productId));
    setStockMap((prev) => {
      if (!(productId in prev)) return prev;
      const next = { ...prev };
      delete next[productId];
      return next;
    });
  };

  const handleSelectBrandTier = (procId: string, tier: BrandTierId) => {
    setSelectedBrandTiers((prev) => ({
      ...prev,
      [procId]: tier,
    }));
  };

  const handleToggleFolder = (folderId: NavFolderId) => {
    setOpenFolders((prev) => ({
      ...prev,
      [folderId]: !prev[folderId],
    }));
  };

  const handleSelectView = (viewId: WorkspaceViewId) => {
    setSearchQuery('');
    setActiveView(viewId);
    const parent = findNavFolderForView(viewId);
    if (parent) {
      setOpenFolders((prev) => (prev[parent.id] ? prev : { ...prev, [parent.id]: true }));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClickBreadcrumb = (segment: BreadcrumbSegment) => {
    if (segment.viewId) {
      handleSelectView(segment.viewId);
      return;
    }
    if (segment.folderId) {
      setSidebarOpen(true);
      setOpenFolders((prev) => ({ ...prev, [segment.folderId!]: true }));
    }
  };

  const isSearchActive = searchQuery.trim().length > 0;

  const activeTopicId = extractTopicIdFromView(activeView);
  const activeTopic = activeTopicId ? getStrengthTopicById(activeTopicId) : null;
  const activeSubtopicId = activeTopic
    ? topicSubtopics[activeTopic.id] ?? activeTopic.defaultSubtopicId
    : undefined;

  const breadcrumbs = useMemo(
    () =>
      getBreadcrumbPath(activeView, {
        subtopicId: activeSubtopicId,
        searchQuery,
      }),
    [activeView, activeSubtopicId, searchQuery]
  );

  const filteredProcedures = useMemo(
    () =>
      filterProcedures(PROCEDURES_DATABASE, {
        category: isSearchActive ? 'Todos' : selectedCategory,
        searchQuery,
        onlyFavorites: isSearchActive ? false : onlyFavorites,
        favoriteIds,
      }),
    [selectedCategory, searchQuery, onlyFavorites, favoriteIds, isSearchActive]
  );

  const searchStrengthResults = useMemo(
    () => (isSearchActive ? searchStrengthCatalog(searchQuery) : []),
    [isSearchActive, searchQuery]
  );

  const searchCustomProducts = useMemo(() => {
    if (!isSearchActive) return [];
    const q = normalizeSearchText(searchQuery);
    return customProducts.filter(
      (cp) =>
        normalizeSearchText(cp.name).includes(q) ||
        normalizeSearchText(cp.brand).includes(q) ||
        normalizeSearchText(cp.quickAction).includes(q) ||
        normalizeSearchText(cp.whereToUse).includes(q) ||
        normalizeSearchText(cp.role).includes(q)
    );
  }, [isSearchActive, searchQuery, customProducts]);

  // Auto-sync soil level if search matches specific symptom
  useEffect(() => {
    if (!searchQuery.trim()) return;
    const updates: Record<string, SoilLevel> = {};
    let changed = false;

    for (const proc of filteredProcedures) {
      const recommended = detectRecommendedSoilLevelForQuery(proc, searchQuery);
      if (recommended && cardSoilLevels[proc.id] !== recommended) {
        updates[proc.id] = recommended;
        changed = true;
      }
    }

    if (changed) {
      setCardSoilLevels((prev) => ({ ...prev, ...updates }));
    }
  }, [searchQuery, filteredProcedures]);

  const handleToggleFavorite = (procId: string) => {
    setFavoriteIds((prev) =>
      prev.includes(procId) ? prev.filter((id) => id !== procId) : [...prev, procId]
    );
  };

  const handleApplyComboToWorkbench = (
    procedureIds: string[],
    soilPreset: SoilLevel
  ) => {
    setFavoriteIds(procedureIds);
    setCardSoilLevels((prev) => {
      const next = { ...prev };
      for (const id of procedureIds) {
        next[id] = soilPreset;
      }
      return next;
    });
  };

  const handleToggleWashStep = (stepId: number) => {
    setCompletedWashSteps((prev) =>
      prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId]
    );
  };

  const handleResetWashSteps = () => {
    setCompletedWashSteps([]);
  };

  const handleChangeSoilLevel = (procId: string, level: SoilLevel) => {
    setCardSoilLevels((prev) => ({
      ...prev,
      [procId]: level,
    }));
  };

  const handleSetAllSoilLevels = (level: SoilLevel) => {
    const next: Record<string, SoilLevel> = {};
    for (const proc of PROCEDURES_DATABASE) {
      next[proc.id] = level;
    }
    setCardSoilLevels(next);
  };

  const handleResetAllFilters = () => {
    setSearchQuery('');
    setSelectedCategory('Todos');
    setOnlyFavorites(false);
  };

  const handleJumpToProcedure = (procedureId: string, productName: string) => {
    const targetProc = PROCEDURES_DATABASE.find((p) => p.id === procedureId);
    setOnlyFavorites(false);
    setSearchQuery('');
    setActiveView('all-procedures');
    setOpenFolders((prev) => ({ ...prev, 'visao-geral': true }));
    if (targetProc) {
      setSelectedCategory(targetProc.category);
      const hasInHeavy = targetProc.heavyMode.products.some(
        (p) => p.name.toLowerCase() === productName.toLowerCase()
      );
      const hasInLight = targetProc.lightMode.products.some(
        (p) => p.name.toLowerCase() === productName.toLowerCase()
      );
      if (hasInHeavy && !hasInLight) {
        handleChangeSoilLevel(targetProc.id, 'heavy');
      } else if (hasInLight && !hasInHeavy) {
        handleChangeSoilLevel(targetProc.id, 'light');
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickToolSwitch = (tool: ActiveToolTab) => {
    if (tool === null) {
      handleSelectView('car-map');
      return;
    }
    handleSelectView(tool as WorkspaceViewId);
  };

  const washProgress = calculateWashProgress(
    completedWashSteps,
    WASH_ORDER_STEPS.length
  );
  const lowStockCount = useMemo(() => {
    const baseLow = VONIXX_PRODUCTS_CATALOG.filter(
      (item) => stockMap[item.id] === 'acabando'
    ).length;
    const customLow = customProducts.filter(
      (item) => stockMap[item.id] === 'acabando'
    ).length;
    return baseLow + customLow;
  }, [stockMap, customProducts]);

  const activeToolForPanel: ActiveToolTab = TOOL_VIEW_IDS.has(activeView)
    ? (activeView as Exclude<ActiveToolTab, null>)
    : null;

  return (
    <div
      id="top"
      data-workshop-mode={workshopMode ? 'on' : 'off'}
      className={`min-h-screen text-zinc-100 flex flex-col transition-colors ${
        workshopMode ? 'bg-black workshop-mode' : 'bg-[#09090b]'
      }`}
    >
      {/* Top Sleek Workspace Bar: Sidebar Toggle + Live Breadcrumb ("Onde Estou") + Search */}
      <WorkspaceHeader
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        breadcrumbs={breadcrumbs}
        onClickBreadcrumb={handleClickBreadcrumb}
        onGoHome={() => handleSelectView('car-map')}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        workshopMode={workshopMode}
        onToggleWorkshopMode={() => setWorkshopMode((prev) => !prev)}
        presentationMode={presentationMode}
        onTogglePresentationMode={() => setPresentationMode((prev) => !prev)}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
      />

      {/* Main Split Workspace: VS Code Explorer Sidebar + Focused Main Stage */}
      <div className="flex flex-1 min-w-0">
        <VsCodeSidebar
          isOpen={sidebarOpen}
          onCloseMobile={() => {
            if (typeof window !== 'undefined' && window.innerWidth < 1024) {
              setSidebarOpen(false);
            }
          }}
          activeView={activeView}
          onSelectView={handleSelectView}
          openFolders={openFolders}
          onToggleFolder={handleToggleFolder}
          workshopMode={workshopMode}
          onToggleWorkshopMode={() => setWorkshopMode((prev) => !prev)}
          washProgressText={`${washProgress.completedCount}/${washProgress.totalSteps}`}
          lowStockCount={lowStockCount}
          timerRunning={timerRunning}
          timerDisplay={formatTimerSeconds(timerRemaining)}
          savedWorkbenchCount={favoriteProductKeys.length + favoriteIds.length}
        />

        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-5 sm:py-6 pb-20">
          <div className="max-w-7xl mx-auto">
            {/* 1. FOCUSED SEARCH MODE (ONLY matching multi-brand products + matching protocols) */}
            {isSearchActive ? (
              <section
                aria-label="Resultados da Busca"
                className="view-fade-in space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#27272a]">
                  <div>
                    <h1 className="text-lg sm:text-xl font-extrabold text-zinc-100 flex items-center gap-2">
                      <Search className="w-5 h-5 text-blue-400 shrink-0" />
                      <span>Resultados para &ldquo;{searchQuery.trim()}&rdquo;</span>
                    </h1>
                    <p className="text-xs text-zinc-400 mt-0.5 tabular-nums">
                      {searchStrengthResults.length + searchCustomProducts.length}{' '}
                      {searchStrengthResults.length + searchCustomProducts.length === 1
                        ? 'produto'
                        : 'produtos'}{' '}
                      encontrados · {filteredProcedures.length}{' '}
                      {filteredProcedures.length === 1 ? 'protocolo' : 'protocolos'} com
                      equipamentos
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetAllFilters}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#18181b] border border-[#27272a] hover:border-zinc-600 text-xs font-semibold text-zinc-200 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 text-blue-400" />
                    <span>Limpar busca</span>
                  </button>
                </div>

                {searchStrengthResults.length === 0 &&
                searchCustomProducts.length === 0 &&
                filteredProcedures.length === 0 ? (
                  <div className="p-10 rounded-2xl bg-[#18181b] border border-[#27272a] text-center">
                    <h2 className="text-base font-bold text-zinc-100">
                      Nenhum resultado encontrado para &ldquo;{searchQuery.trim()}&rdquo;
                    </h2>
                    <p className="text-xs sm:text-sm text-zinc-400 mt-1.5 max-w-md mx-auto">
                      Tente buscar por &ldquo;chuva ácida&rdquo;, &ldquo;pneu&rdquo;,
                      &ldquo;motor&rdquo;, &ldquo;couro&rdquo;, &ldquo;teto&rdquo;,
                      &ldquo;extratora&rdquo; ou o nome de uma marca (Vonixx, Easytech,
                      Protelim).
                    </p>
                    <button
                      type="button"
                      onClick={handleResetAllFilters}
                      className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Voltar ao painel</span>
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Matching Custom Products added by User / AI */}
                    {searchCustomProducts.length > 0 && (
                      <div className="space-y-3">
                        <h2 className="text-sm font-extrabold text-zinc-200">
                          Seus Produtos Adicionados ({searchCustomProducts.length})
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                          {searchCustomProducts.map((cp) => (
                            <article
                              key={cp.id}
                              className="flex flex-col justify-between rounded-xl bg-[#18181b] border border-blue-500/45 p-3.5 transition-all"
                            >
                              <div>
                                <ProductPackageImage
                                  src={cp.imagePath}
                                  brand={cp.brand}
                                  productName={cp.name}
                                  volume={cp.volume}
                                  packageType={cp.packageType}
                                  accentColor={cp.bottleStyle.labelAccent}
                                  variant="stage"
                                  className="h-36 mb-3"
                                />
                                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                                  <span className="uppercase tracking-wider text-blue-400">
                                    {cp.brand}
                                  </span>
                                  <span className="text-zinc-600">·</span>
                                  <span className="text-amber-400 font-mono">
                                    {cp.dilution}
                                  </span>
                                </div>
                                <h3 className="text-base font-extrabold text-zinc-100 mt-0.5">
                                  {cp.name} ({cp.volume})
                                </h3>
                                <p className="text-xs text-zinc-300 mt-1.5 leading-relaxed">
                                  {cp.quickAction}
                                </p>
                                <p className="text-[11px] text-zinc-400 mt-1.5">
                                  <strong className="text-zinc-200">Onde usar:</strong>{' '}
                                  {cp.whereToUse}
                                </p>
                              </div>
                              <div className="mt-3 pt-2.5 border-t border-zinc-800/80 space-y-2">
                                <ProductActionLinks
                                  brand={cp.brand}
                                  productName={cp.name}
                                  compact
                                  workshopMode={workshopMode}
                                />
                                <button
                                  type="button"
                                  onClick={() => handleSelectView('inventory')}
                                  className="w-full inline-flex items-center justify-between text-[11px] font-bold text-blue-400 hover:text-blue-300 pt-1 cursor-pointer"
                                >
                                  <span>Ver no Controle de Estoque</span>
                                  <ArrowRight className="w-3 h-3 shrink-0" />
                                </button>
                              </div>
                            </article>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Matching Strength-Tiered Products */}
                    {searchStrengthResults.length > 0 && (
                      <div className="space-y-3">
                        <h2 className="text-sm font-extrabold text-zinc-200">
                          Produtos Equivalentes Encontrados ({searchStrengthResults.length})
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                          {searchStrengthResults.map(({ topic, product }) => {
                            const lvlMeta = getStrengthBadgeMeta(product.strength);
                            return (
                              <article
                                key={`${topic.id}-${product.id}`}
                                className="flex flex-col justify-between rounded-xl bg-[#18181b] border border-[#27272a] hover:border-zinc-600 p-3.5 transition-all"
                              >
                                <div>
                                  <ProductPackageImage
                                    src={product.imageUrl}
                                    brand={product.brand}
                                    productName={product.officialName}
                                    volume={product.dilutionHint}
                                    packageType={product.packageType}
                                    accentColor={product.accentColor}
                                    variant="stage"
                                    className="h-36 mb-3"
                                  />
                                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                                    <span className="uppercase tracking-wider text-blue-400">
                                      {product.brand}
                                    </span>
                                    <span className="text-zinc-600">·</span>
                                    <span className="text-zinc-300">
                                      {lvlMeta.emoji} {lvlMeta.shortLabel}
                                    </span>
                                  </div>
                                  <h3 className="text-base font-extrabold text-zinc-100 mt-0.5">
                                    {product.officialName}
                                  </h3>
                                  <p className="text-xs text-zinc-300 mt-1.5 leading-relaxed">
                                    {product.summary}
                                  </p>
                                  <p className="text-[11px] text-zinc-400 mt-1.5">
                                    <strong className="text-zinc-200">Como usar:</strong>{' '}
                                    {product.howToUse}
                                  </p>
                                </div>
                                <div className="mt-3 pt-2.5 border-t border-zinc-800/80 space-y-2">
                                  <ProductActionLinks
                                    brand={product.brand}
                                    productName={product.officialName}
                                    compact
                                    workshopMode={workshopMode}
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setTopicSubtopics((prev) => ({
                                        ...prev,
                                        [topic.id]: product.subtopicId,
                                      }));
                                      handleSelectView(
                                        `topic:${topic.id}` as WorkspaceViewId
                                      );
                                    }}
                                    className="w-full inline-flex items-center justify-between text-[11px] font-bold text-blue-400 hover:text-blue-300 pt-1 cursor-pointer"
                                  >
                                    <span>
                                      Abrir pasta: {topic.folderLabel} › {topic.title}
                                    </span>
                                    <ArrowRight className="w-3 h-3 shrink-0" />
                                  </button>
                                </div>
                              </article>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Matching Procedures & Equipment */}
                    {filteredProcedures.length > 0 && (
                      <div className="space-y-3 pt-2">
                        <h2 className="text-sm font-extrabold text-zinc-200">
                          Protocolos e Equipamentos Necessários ({filteredProcedures.length})
                        </h2>
                        <div className="grid grid-cols-1 gap-5">
                          {filteredProcedures.map((procedure) => (
                            <ProcedureCard
                              key={procedure.id}
                              procedure={procedure}
                              soilLevel={cardSoilLevels[procedure.id] ?? 'light'}
                              onChangeSoilLevel={handleChangeSoilLevel}
                              isFavorite={favoriteIds.includes(procedure.id)}
                              onToggleFavorite={handleToggleFavorite}
                              selectedBrandTier={
                                selectedBrandTiers[procedure.id] ?? 'equilibrio'
                              }
                              onSelectBrandTier={handleSelectBrandTier}
                              searchFocusMode
                              searchQuery={searchQuery}
                              workshopMode={workshopMode}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </section>
            ) : activeView === 'customer-history' ? (
              <CustomerAppointmentHistory />
            ) : activeTopic ? (
              /* 2. STRENGTH-TIERED MULTI-BRAND CATALOG VIEW (Exterior & Rodas / Interior & Estofados) */
              <StrengthTopicCatalogView
                topic={activeTopic}
                activeSubtopicId={activeSubtopicId ?? activeTopic.defaultSubtopicId}
                onChangeSubtopic={(subId) =>
                  setTopicSubtopics((prev) => ({
                    ...prev,
                    [activeTopic.id]: subId,
                  }))
                }
                workshopMode={workshopMode}
                soilLevel={cardSoilLevels[activeTopic.relatedProcedureId] ?? 'light'}
                onChangeSoilLevel={handleChangeSoilLevel}
                isFavorite={favoriteIds.includes(activeTopic.relatedProcedureId)}
                onToggleFavorite={handleToggleFavorite}
                selectedBrandTier={
                  selectedBrandTiers[activeTopic.relatedProcedureId] ?? 'equilibrio'
                }
                onSelectBrandTier={handleSelectBrandTier}
                favoriteProductKeys={favoriteProductKeys}
                onToggleFavoriteProduct={handleToggleFavoriteProduct}
                personalNotes={personalNotes}
                onChangePersonalNote={handleChangePersonalNote}
                presentationMode={presentationMode}
                compareKeys={compareKeys}
                onAddToCompare={handleAddToCompare}
              />
            ) : activeToolForPanel !== null ? (
              /* 3. ALL INTERACTIVE TOOLS (3D Car Map, Minha Bancada, Chat IA, Comparator, Guided Flow, Light, WhatsApp, Checklist, Timer, etc.) */
              <QuickToolsPanel
                activeTool={activeToolForPanel}
                onSelectTool={handleQuickToolSwitch}
                completedWashSteps={completedWashSteps}
                onToggleWashStep={handleToggleWashStep}
                onResetWashSteps={handleResetWashSteps}
                favoriteIds={favoriteIds}
                onToggleFavorite={handleToggleFavorite}
                onJumpToProcedure={handleJumpToProcedure}
                onApplyComboToWorkbench={handleApplyComboToWorkbench}
                workshopMode={workshopMode}
                onToggleWorkshopMode={() => setWorkshopMode((prev) => !prev)}
                stockMap={stockMap}
                onChangeStock={handleChangeStock}
                purchaseMap={purchaseMap}
                onTogglePurchase={handleTogglePurchase}
                activeTimerPreset={activeTimerPreset}
                timerRemaining={timerRemaining}
                timerRunning={timerRunning}
                timerSoundEnabled={timerSoundEnabled}
                onSelectTimerPreset={handleSelectTimerPreset}
                onQuickStartSeconds={handleQuickStartSeconds}
                onToggleTimerRun={handleToggleTimerRun}
                onResetTimer={handleResetTimer}
                onToggleTimerSound={() => setTimerSoundEnabled((prev) => !prev)}
                selectedBrandTiers={selectedBrandTiers}
                onSelectBrandTier={handleSelectBrandTier}
                hideHubGrid
                onOpenStrengthTopic={(viewId) => handleSelectView(viewId)}
                favoriteProductKeys={favoriteProductKeys}
                onToggleFavoriteProduct={handleToggleFavoriteProduct}
                personalNotes={personalNotes}
                onChangePersonalNote={handleChangePersonalNote}
                generalNotes={generalNotes}
                onChangeGeneralNotes={setGeneralNotes}
                presentationMode={presentationMode}
                compareKeys={compareKeys}
                onChangeCompareKeys={setCompareKeys}
                onAddToCompare={handleAddToCompare}
                customProducts={customProducts}
                onOpenAddProductModal={() => setAddProductModalOpen(true)}
                onAddCustomProduct={handleAddCustomProduct}
                onDeleteCustomProduct={handleDeleteCustomProduct}
                onNavigateToInventory={() => handleSelectView('inventory')}
              />
            ) : (
              /* 4. ALL PROCEDURES VIEW (Visão Geral > Todos os Protocolos) */
              <section
                id="procedimentos-grid"
                aria-label="Todos os Protocolos Técnicos"
                className="view-fade-in space-y-5"
              >
                <div className="flex flex-col gap-3 pb-4 border-b border-[#27272a]">
                  <div>
                    <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-100">
                      Todos os Protocolos Técnicos ({PROCEDURES_DATABASE.length} Áreas)
                    </h1>
                    <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">
                      Passo a passo completo com equipamentos, nível de sujeira (Pouco Sujo / Muito Sujo) e seletor de marcas.
                    </p>
                  </div>

                  {/* Category Filter Bar */}
                  <div
                    role="tablist"
                    aria-label="Categorias de Estética Automotiva"
                    className="flex items-center gap-1.5 overflow-x-auto lg:flex-wrap no-scrollbar pb-1"
                  >
                    {CATEGORIES.map((category) => {
                      const isSelected =
                        selectedCategory === category && !onlyFavorites;
                      return (
                        <button
                          key={category}
                          type="button"
                          role="tab"
                          aria-selected={isSelected}
                          onClick={() => {
                            setOnlyFavorites(false);
                            setSelectedCategory(category);
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                            isSelected
                              ? 'bg-blue-600 text-white'
                              : 'bg-[#18181b] border border-[#27272a] text-zinc-400 hover:text-zinc-100 hover:border-zinc-700'
                          }`}
                        >
                          {category}
                        </button>
                      );
                    })}
                  </div>

                  {/* Sub-toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-2 text-xs text-zinc-400 tabular-nums">
                      <span>
                        Exibindo{' '}
                        <strong className="text-zinc-100">
                          {filteredProcedures.length}
                        </strong>{' '}
                        de {PROCEDURES_DATABASE.length} protocolos
                      </span>
                      {(selectedCategory !== 'Todos' || onlyFavorites) && (
                        <>
                          <span aria-hidden="true">·</span>
                          <button
                            type="button"
                            onClick={handleResetAllFilters}
                            className="text-blue-400 hover:text-blue-300 font-semibold underline underline-offset-4 cursor-pointer"
                          >
                            Mostrar todos
                          </button>
                        </>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setOnlyFavorites((prev) => !prev)}
                        aria-pressed={onlyFavorites}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                          onlyFavorites
                            ? 'bg-amber-500 text-zinc-950 border-amber-400'
                            : 'bg-[#18181b] border-[#27272a] text-zinc-300 hover:border-zinc-700'
                        }`}
                      >
                        <Star
                          className={`w-3.5 h-3.5 ${
                            onlyFavorites
                              ? 'text-zinc-950 fill-zinc-950'
                              : favoriteIds.length > 0
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-zinc-500'
                          }`}
                        />
                        <span>Favoritos ({favoriteIds.length})</span>
                      </button>

                      <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#18181b] border border-[#27272a]">
                        <button
                          type="button"
                          onClick={() => handleSetAllSoilLevels('light')}
                          className="px-2.5 py-1 rounded text-xs font-medium text-zinc-300 hover:text-emerald-300 hover:bg-zinc-800/80 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          🟢 Pouco Sujo
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSetAllSoilLevels('heavy')}
                          className="px-2.5 py-1 rounded text-xs font-medium text-zinc-300 hover:text-red-300 hover:bg-zinc-800/80 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          🔴 Muito Sujo
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {filteredProcedures.length === 0 ? (
                  <div className="p-10 rounded-2xl bg-[#18181b] border border-[#27272a] text-center">
                    <h2 className="text-base font-bold text-zinc-100">
                      Nenhum procedimento marcado nos Favoritos
                    </h2>
                    <p className="text-xs sm:text-sm text-zinc-400 max-w-md mx-auto mt-1.5">
                      Marque a estrela nos cards que você pretende executar no veículo do
                      dia para filtrá-los aqui.
                    </p>
                    <button
                      type="button"
                      onClick={handleResetAllFilters}
                      className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Ver todos os protocolos</span>
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-6">
                    {filteredProcedures.map((procedure) => (
                      <ProcedureCard
                        key={procedure.id}
                        procedure={procedure}
                        soilLevel={cardSoilLevels[procedure.id] ?? 'light'}
                        onChangeSoilLevel={handleChangeSoilLevel}
                        isFavorite={favoriteIds.includes(procedure.id)}
                        onToggleFavorite={handleToggleFavorite}
                        selectedBrandTier={
                          selectedBrandTiers[procedure.id] ?? 'equilibrio'
                        }
                        onSelectBrandTier={handleSelectBrandTier}
                        workshopMode={workshopMode}
                      />
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>
        </main>
      </div>

      {/* Compact Floating Mini-Timer (visible ONLY while chemical timer is actively running & SafetyTimer view is not open) */}
      {(timerRunning || timerRemaining === 0) && activeView !== 'safety-timer' && (
        <div
          role="status"
          className={`fixed top-16 right-4 z-50 flex items-center gap-3 px-4 py-2.5 rounded-xl border shadow-2xl ${
            timerRemaining === 0
              ? 'bg-red-700 border-red-400 text-white'
              : timerRemaining <= 10
              ? 'bg-amber-600 border-amber-300 text-zinc-950'
              : 'bg-[#18181b] border-blue-500 text-zinc-100'
          }`}
        >
          <button
            type="button"
            onClick={() => handleSelectView('safety-timer')}
            className="flex items-center gap-2 text-xs font-bold cursor-pointer"
          >
            <Timer className="w-4 h-4 shrink-0" />
            <span className="truncate max-w-[140px]">
              {activeTimerPreset.productName}
            </span>
            <span className="font-mono text-sm font-extrabold tabular-nums">
              {formatTimerSeconds(timerRemaining)}
            </span>
          </button>
          <button
            type="button"
            onClick={handleToggleTimerRun}
            aria-label={timerRunning ? 'Pausar cronômetro' : 'Continuar cronômetro'}
            className="p-1.5 rounded-lg bg-black/25 hover:bg-black/40 cursor-pointer"
          >
            {timerRunning ? (
              <Pause className="w-3.5 h-3.5" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={handleResetTimer}
            aria-label="Zerar cronômetro"
            className="p-1.5 rounded-lg bg-black/25 hover:bg-black/40 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Floating Quick Workbench AI Chat (Item 18 — hidden when already on full AI Chat page) */}
      {activeView !== 'ai-assistant' && (
        <WorkbenchAiChat
          mode="floating"
          workshopMode={workshopMode}
          customProducts={customProducts}
          onAddCustomProduct={handleAddCustomProduct}
          onOpenInventory={() => handleSelectView('inventory')}
        />
      )}

      {/* Add New Product with AI Modal (accessible from Produtos & Estoque) */}
      <AddProductAiModal
        isOpen={addProductModalOpen}
        onClose={() => setAddProductModalOpen(false)}
        onSaveProduct={handleAddCustomProduct}
      />

      {/* Non-intrusive PWA Offline Connectivity Indicator */}
      <OfflineIndicator />
    </div>
  );
}
