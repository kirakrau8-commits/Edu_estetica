import React, { useState, useEffect, useMemo } from 'react';
import { Search, X, Star, RotateCcw, ArrowLeft, Timer, Pause, Play } from 'lucide-react';
import {
  CATEGORIES,
  CategoryId,
  PROCEDURES_DATABASE,
  QUICK_SEARCH_TERMS,
  SoilLevel,
} from './data/vonixxDatabase';
import {
  CHEMICAL_TIMER_PRESETS,
  ChemicalTimerPreset,
  StockStatus,
} from './data/workshopData';
import {
  filterProcedures,
  detectRecommendedSoilLevelForQuery,
} from './utils/detailingLogic';
import { formatTimerSeconds } from './utils/workshopLogic';
import { TopBar, ActiveToolTab } from './components/TopBar';
import { QuickToolsPanel } from './components/QuickToolsPanel';
import { ProcedureCard } from './components/ProcedureCard';

const STORAGE_KEYS = {
  FAVORITES: 'top_detail_vonixx_favorites_v1',
  WASH_STEPS: 'top_detail_vonixx_wash_steps_v1',
  SOIL_LEVELS: 'top_detail_vonixx_soil_levels_v1',
  WORKSHOP_MODE: 'top_detail_workshop_mode_v1',
  INVENTORY_STOCK: 'top_detail_inventory_stock_v1',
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

function playTimerBeep(frequency: number, durationMs: number) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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

export default function App() {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('Todos');
  const [activeTool, setActiveTool] = useState<ActiveToolTab>(null);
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

  // Live chemical timer state (shared across tabs)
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
  const [completedWashSteps, setCompletedWashSteps] = useState<number[]>(() =>
    getInitialArray<number>(STORAGE_KEYS.WASH_STEPS)
  );
  const [cardSoilLevels, setCardSoilLevels] = useState<Record<string, SoilLevel>>(() =>
    getInitialSoilLevels()
  );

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
      localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favoriteIds));
    } catch {
      // ignore storage write error
    }
  }, [favoriteIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.WASH_STEPS, JSON.stringify(completedWashSteps));
    } catch {
      // ignore storage write error
    }
  }, [completedWashSteps]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SOIL_LEVELS, JSON.stringify(cardSoilLevels));
    } catch {
      // ignore storage write error
    }
  }, [cardSoilLevels]);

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

  const handleChangeStock = (productId: string, status: StockStatus) => {
    setStockMap((prev) => ({
      ...prev,
      [productId]: status,
    }));
  };

  const isSearchActive = searchQuery.trim().length > 0;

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

  // Automatically switch a card's soil level if the user searches a symptom specific to light or heavy mode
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

  const handleClearFavorites = () => {
    setFavoriteIds([]);
    setOnlyFavorites(false);
  };

  const handleApplyComboToWorkbench = (procedureIds: string[], soilPreset: SoilLevel) => {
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
    setActiveTool(null);
    if (targetProc) {
      setSelectedCategory(targetProc.category);
      setSearchQuery('');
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
    const gridEl = document.getElementById('procedimentos-grid');
    if (gridEl) {
      gridEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (value.trim().length > 0) {
      setActiveTool(null);
      setSelectedCategory('Todos');
      setOnlyFavorites(false);
    }
  };

  const handleSelectToolFromNav = (tool: ActiveToolTab) => {
    if (tool !== null || searchQuery.trim().length > 0) {
      setSearchQuery('');
    }
    setActiveTool(tool);
  };

  return (
    <div
      id="top"
      data-workshop-mode={workshopMode ? 'on' : 'off'}
      className={`min-h-screen text-zinc-100 flex flex-col transition-colors ${
        workshopMode ? 'bg-black workshop-mode' : 'bg-[#09090b]'
      }`}
    >
      {/* Top Navigation Bar (Strict 3-Zone Contract) */}
      <TopBar
        activeTool={activeTool}
        onSelectTool={handleSelectToolFromNav}
        workshopMode={workshopMode}
      />

      <main className="flex-1 pb-16">
        {/* 1. Hero Section & Busca Inteligente ("Spotlight") */}
        <section
          aria-label="Busca Inteligente Spotlight"
          className={`relative px-4 sm:px-6 border-b border-[#27272a] ${
            workshopMode
              ? 'bg-black'
              : 'bg-gradient-to-b from-blue-950/15 via-[#09090b] to-[#09090b]'
          } ${isSearchActive ? 'py-4' : 'pt-5 pb-5'}`}
        >
          <div className="max-w-4xl mx-auto text-center">
            {!isSearchActive && (
              <>
                <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-zinc-400 mb-2">
                  <span className="text-blue-400 font-semibold">
                    Guia Prático de Estética Automotiva
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Linha Oficial Vonixx</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">28 Produtos, 24 Equipamentos &amp; 16 Ferramentas</span>
                </div>

                <h1
                  className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-zinc-100 mx-auto max-w-3xl"
                  style={{ textWrap: 'balance' }}
                >
                  TOP Detail — Protocolo Técnico e Central de Oficina Vonixx
                </h1>

                <p className="text-xs sm:text-sm text-zinc-400 mt-1.5 max-w-2xl mx-auto">
                  Pesquise por área ou problema para ver só os produtos e equipamentos necessários, ou use o Mapa do Carro, Cronômetro, Inspeção de Avarias e Controle de Estoque.
                </p>
              </>
            )}

            {/* Centered Spotlight Search Bar */}
            <div className={`${isSearchActive ? 'mt-0' : 'mt-4'} max-w-2xl mx-auto`}>
              <div className="relative flex items-center">
                <Search
                  aria-hidden="true"
                  className="absolute left-4 w-5 h-5 text-blue-400 pointer-events-none"
                />
                <input
                  id="spotlight-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  aria-label="Buscar por área do carro ou problema/sintoma"
                  placeholder='Buscar por área ("lataria", "motor", "couro", "teto", "estofado") ou sintoma ("chuva ácida", "piche", "mofo")...'
                  className={`w-full pl-12 ${searchQuery ? 'pr-28' : 'pr-4'} ${
                    workshopMode ? 'py-4 text-base' : 'py-3 text-sm sm:text-base'
                  } rounded-xl bg-[#18181b] border border-[#27272a] focus:border-blue-500 text-zinc-100 placeholder:text-zinc-500 shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all`}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Limpar busca"
                    className="absolute right-2.5 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-200 transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Limpar</span>
                  </button>
                )}
              </div>

              {/* Quick Spotlight Symptom & Area Shortcuts (hidden while searching so screen stays clean) */}
              {!isSearchActive && (
                <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
                  <span className="text-xs text-zinc-500 mr-1">Busca rápida:</span>
                  {QUICK_SEARCH_TERMS.map((item) => {
                    const isActive = searchQuery.toLowerCase() === item.label.toLowerCase();
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => handleSearchChange(isActive ? '' : item.label)}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          isActive
                            ? 'bg-blue-600 text-white'
                            : 'bg-[#18181b] border border-[#27272a] text-zinc-300 hover:border-zinc-700 hover:text-zinc-100'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 2. Central de Ferramentas da Oficina (oculta durante busca ativa para manter foco total) */}
        {!isSearchActive && (
          <div className="pt-5">
            <QuickToolsPanel
              activeTool={activeTool}
              onSelectTool={setActiveTool}
              completedWashSteps={completedWashSteps}
              onToggleWashStep={handleToggleWashStep}
              onResetWashSteps={handleResetWashSteps}
              favoriteIds={favoriteIds}
              onToggleFavorite={handleToggleFavorite}
              onClearFavorites={handleClearFavorites}
              onlyFavorites={onlyFavorites}
              onToggleOnlyFavorites={() => setOnlyFavorites((prev) => !prev)}
              cardSoilLevels={cardSoilLevels}
              onJumpToProcedure={handleJumpToProcedure}
              onApplyComboToWorkbench={handleApplyComboToWorkbench}
              workshopMode={workshopMode}
              onToggleWorkshopMode={() => setWorkshopMode((prev) => !prev)}
              stockMap={stockMap}
              onChangeStock={handleChangeStock}
              activeTimerPreset={activeTimerPreset}
              timerRemaining={timerRemaining}
              timerRunning={timerRunning}
              timerSoundEnabled={timerSoundEnabled}
              onSelectTimerPreset={handleSelectTimerPreset}
              onToggleTimerRun={handleToggleTimerRun}
              onResetTimer={handleResetTimer}
              onToggleTimerSound={() => setTimerSoundEnabled((prev) => !prev)}
            />
          </div>
        )}

        {/* 3. Navegação por Categorias & Procedimentos */}
        <section
          id="procedimentos-grid"
          aria-label={
            isSearchActive
              ? 'Resultado Focado da Busca'
              : 'Navegação por Categorias e Procedimentos'
          }
          className={`w-full max-w-7xl mx-auto px-4 sm:px-6 ${isSearchActive ? 'pt-5' : ''}`}
        >
          {isSearchActive ? (
            /* Clean Focused Search Bar Header — ONLY result summary + back button */
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[#27272a]">
              <div className="text-xs sm:text-sm text-zinc-400">
                Mostrando apenas produtos e equipamentos para{' '}
                <strong className="text-zinc-100">&ldquo;{searchQuery.trim()}&rdquo;</strong>
                <span className="mx-2 text-zinc-600" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono text-blue-400 tabular-nums">
                  {filteredProcedures.length}{' '}
                  {filteredProcedures.length === 1 ? 'resultado' : 'resultados'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleResetAllFilters}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#18181b] border border-[#27272a] hover:border-zinc-600 text-xs font-semibold text-zinc-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-blue-400" />
                <span>Voltar para tudo</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3 pb-4 mb-5 border-b border-[#27272a]">
              {/* Horizontal Category Navigation */}
              <div
                role="tablist"
                aria-label="Categorias de Estética Automotiva"
                className="flex items-center gap-1.5 overflow-x-auto lg:flex-wrap no-scrollbar pb-1"
              >
                {CATEGORIES.map((category) => {
                  const isSelected = selectedCategory === category && !onlyFavorites;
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
                      className={`px-3 py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                        isSelected
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'bg-[#18181b] border border-[#27272a] text-zinc-400 hover:text-zinc-100 hover:border-zinc-700'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              {/* Sub-toolbar: Result count, Minha Bancada Filter & Global Soil Level Switch */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2 text-xs text-zinc-400 tabular-nums">
                  <span>
                    Exibindo{' '}
                    <strong className="text-zinc-100">{filteredProcedures.length}</strong> de{' '}
                    {PROCEDURES_DATABASE.length} procedimentos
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
                    <span>Minha Bancada ({favoriteIds.length})</span>
                  </button>

                  <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#18181b] border border-[#27272a]">
                    <button
                      type="button"
                      onClick={() => handleSetAllSoilLevels('light')}
                      className="px-2.5 py-1 rounded text-xs font-medium text-zinc-300 hover:text-emerald-300 hover:bg-zinc-800/80 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      🟢 Todos Pouco Sujo
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetAllSoilLevels('heavy')}
                      className="px-2.5 py-1 rounded text-xs font-medium text-zinc-300 hover:text-red-300 hover:bg-zinc-800/80 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      🔴 Todos Muito Sujo
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 4. Cards Interativos de Procedimentos */}
          {filteredProcedures.length === 0 ? (
            <div className="p-10 rounded-2xl bg-[#18181b] border border-[#27272a] text-center my-6">
              <h2 className="text-lg font-bold text-zinc-100">
                {onlyFavorites
                  ? 'Nenhum procedimento salvo na Minha Bancada'
                  : 'Nenhum procedimento encontrado para esse filtro'}
              </h2>
              <p className="text-sm text-zinc-400 max-w-md mx-auto mt-1.5">
                {onlyFavorites
                  ? 'Marque a estrela nos cards que você pretende executar no veículo do dia para filtrá-los aqui.'
                  : `Não encontramos protocolos para "${searchQuery.trim()}". Tente buscar por "motor", "rodas", "estofado", "couro", "chuva ácida" ou "piche".`}
              </p>
              <button
                type="button"
                onClick={handleResetAllFilters}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Limpar Busca e Ver Todos os Procedimentos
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
                  searchFocusMode={isSearchActive}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Compact Floating Mini-Timer (visible ONLY while chemical timer is actively running & SafetyTimer panel is closed) */}
      {(timerRunning || timerRemaining === 0) && activeTool !== 'safety-timer' && (
        <div
          role="status"
          className={`fixed bottom-4 right-4 z-50 flex items-center gap-3 px-4 py-2.5 rounded-xl border shadow-2xl ${
            timerRemaining === 0
              ? 'bg-red-700 border-red-400 text-white'
              : timerRemaining <= 10
              ? 'bg-amber-600 border-amber-300 text-zinc-950'
              : 'bg-[#18181b] border-blue-500 text-zinc-100'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setActiveTool('safety-timer');
            }}
            className="flex items-center gap-2 text-xs font-bold cursor-pointer"
          >
            <Timer className="w-4 h-4 shrink-0" />
            <span className="truncate max-w-[140px]">{activeTimerPreset.productName}</span>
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
            {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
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

      {/* Clean Footer with Official pH Color Legend */}
      <footer
        className={`border-t border-[#27272a] py-6 px-4 sm:px-8 ${
          workshopMode ? 'bg-black' : 'bg-[#09090b]'
        }`}
      >
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-400">
          <div>
            <strong className="text-zinc-200">TOP Detail</strong> — Guia Prático de Estética Automotiva (Linha Vonixx)
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span>🟢 pH Neutro</span>
            <span aria-hidden="true">·</span>
            <span>🔵 pH Alcalino</span>
            <span aria-hidden="true">·</span>
            <span>🔴 pH Ácido</span>
            <span aria-hidden="true">·</span>
            <span>⚪ Acabamento/Proteção</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
