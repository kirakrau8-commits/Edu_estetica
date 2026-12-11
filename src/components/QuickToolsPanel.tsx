import React, { useState, useMemo, useEffect } from 'react';
import {
  Beaker,
  CheckSquare,
  Star,
  RotateCcw,
  Check,
  X,
  Droplets,
  Wrench,
  Filter,
  Trash2,
  BookOpen,
  Search,
  ArrowRight,
  MapPin,
  ClipboardCheck,
  Timer,
  Sparkles,
  Layers,
  Shield,
  Grid3X3,
  PackageCheck,
  Palette,
  ShieldPlus,
  BookMarked,
  GraduationCap,
  Moon,
} from 'lucide-react';
import {
  DILUTION_RATIOS,
  WASH_ORDER_STEPS,
  PROCEDURES_DATABASE,
  VONIXX_PRODUCTS_CATALOG,
  EQUIPMENT_CATALOG,
  EQUIPMENT_AREAS,
  EquipmentArea,
  PhType,
  SoilLevel,
} from '../data/vonixxDatabase';
import {
  ChemicalTimerPreset,
  StockStatus,
} from '../data/workshopData';
import {
  calculateDilution,
  calculateWashProgress,
  buildWorkbenchSummary,
  filterProductsCatalog,
  filterEquipmentCatalog,
} from '../utils/detailingLogic';
import { formatTimerSeconds } from '../utils/workshopLogic';
import { ActiveToolTab } from './TopBar';
import { VonixxBottleMockup } from './VonixxBottleMockup';
import { EquipmentThumbnail } from './EquipmentThumbnail';
import { CarInteractiveMap } from './tools/CarInteractiveMap';
import { DamageInspectionTool } from './tools/DamageInspectionTool';
import { SafetyTimerTool } from './tools/SafetyTimerTool';
import { StainDiagnosisTool } from './tools/StainDiagnosisTool';
import { ProtectionSelectorTool } from './tools/ProtectionSelectorTool';
import { ComboSimulatorTool } from './tools/ComboSimulatorTool';
import { SurfaceCompatibilityTool } from './tools/SurfaceCompatibilityTool';
import { ToolsHardwareGuide } from './tools/ToolsHardwareGuide';
import { EpiFirstAidTool } from './tools/EpiFirstAidTool';
import { GlossaryTool } from './tools/GlossaryTool';
import { QuizTrainingTool } from './tools/QuizTrainingTool';
import { InventoryShoppingTool } from './tools/InventoryShoppingTool';

type ToolGroup = 'box' | 'diagnostico' | 'guias';

interface QuickToolsPanelProps {
  activeTool: ActiveToolTab;
  onSelectTool: (tool: ActiveToolTab) => void;
  completedWashSteps: number[];
  onToggleWashStep: (stepId: number) => void;
  onResetWashSteps: () => void;
  favoriteIds: string[];
  onToggleFavorite: (procId: string) => void;
  onClearFavorites: () => void;
  onlyFavorites: boolean;
  onToggleOnlyFavorites: () => void;
  cardSoilLevels: Record<string, SoilLevel>;
  onJumpToProcedure: (procedureId: string, productName: string) => void;
  onApplyComboToWorkbench: (procedureIds: string[], soilPreset: SoilLevel) => void;
  workshopMode: boolean;
  onToggleWorkshopMode: () => void;
  stockMap: Record<string, StockStatus>;
  onChangeStock: (productId: string, status: StockStatus) => void;
  // Shared live chemical timer props
  activeTimerPreset: ChemicalTimerPreset;
  timerRemaining: number;
  timerRunning: boolean;
  timerSoundEnabled: boolean;
  onSelectTimerPreset: (preset: ChemicalTimerPreset) => void;
  onToggleTimerRun: () => void;
  onResetTimer: () => void;
  onToggleTimerSound: () => void;
}

const VOLUME_PRESETS = [500, 1000, 1500, 2000, 5000];

const PH_FILTERS: { id: PhType | 'all'; label: string }[] = [
  { id: 'all', label: 'Todos (28)' },
  { id: 'neutro', label: '🟢 pH Neutro' },
  { id: 'alcalino', label: '🔵 pH Alcalino' },
  { id: 'acido', label: '🔴 pH Ácido' },
  { id: 'acabamento', label: '⚪ Acabamento' },
];

const getPhColorClass = (phType: PhType): string => {
  switch (phType) {
    case 'neutro':
      return 'text-emerald-400';
    case 'alcalino':
      return 'text-blue-400';
    case 'acido':
      return 'text-red-400';
    case 'acabamento':
      return 'text-zinc-200';
  }
};

const TOOL_GROUP_MAP: Record<Exclude<ActiveToolTab, null>, ToolGroup> = {
  'car-map': 'box',
  'damage-inspection': 'box',
  'wash-order': 'box',
  'safety-timer': 'box',
  calculator: 'box',
  workbench: 'box',
  'stain-finder': 'diagnostico',
  'combo-simulator': 'diagnostico',
  'protection-selector': 'diagnostico',
  'surface-matrix': 'diagnostico',
  products: 'diagnostico',
  inventory: 'diagnostico',
  'tools-guide': 'guias',
  'epi-safety': 'guias',
  glossary: 'guias',
  quiz: 'guias',
};

export const QuickToolsPanel: React.FC<QuickToolsPanelProps> = ({
  activeTool,
  onSelectTool,
  completedWashSteps,
  onToggleWashStep,
  onResetWashSteps,
  favoriteIds,
  onToggleFavorite,
  onClearFavorites,
  onlyFavorites,
  onToggleOnlyFavorites,
  cardSoilLevels,
  onJumpToProcedure,
  onApplyComboToWorkbench,
  workshopMode,
  onToggleWorkshopMode,
  stockMap,
  onChangeStock,
  activeTimerPreset,
  timerRemaining,
  timerRunning,
  timerSoundEnabled,
  onSelectTimerPreset,
  onToggleTimerRun,
  onResetTimer,
  onToggleTimerSound,
}) => {
  const [activeGroup, setActiveGroup] = useState<ToolGroup>('box');
  const [volumeInput, setVolumeInput] = useState<string>('1000');
  const [selectedDenominator, setSelectedDenominator] = useState<number>(10);
  const [catalogMode, setCatalogMode] = useState<'products' | 'equipment'>('products');
  const [catalogSearch, setCatalogSearch] = useState<string>('');
  const [catalogPhFilter, setCatalogPhFilter] = useState<PhType | 'all'>('all');
  const [equipmentSearch, setEquipmentSearch] = useState<string>('');
  const [equipmentAreaFilter, setEquipmentAreaFilter] = useState<EquipmentArea | 'Todos'>('Todos');

  // Keep the hub group synced if a tool is opened via TopBar
  useEffect(() => {
    if (activeTool) {
      setActiveGroup(TOOL_GROUP_MAP[activeTool]);
    }
  }, [activeTool]);

  const numericVolume = Number(volumeInput) > 0 ? Number(volumeInput) : 0;
  const dilutionResult = calculateDilution(numericVolume, selectedDenominator);
  const activeRatioMeta =
    DILUTION_RATIOS.find((r) => r.denominator === selectedDenominator) ?? DILUTION_RATIOS[1];

  const washProgress = calculateWashProgress(completedWashSteps, WASH_ORDER_STEPS.length);
  const workbenchSummary = buildWorkbenchSummary(
    PROCEDURES_DATABASE,
    favoriteIds,
    cardSoilLevels
  );

  const lowStockCount = useMemo(
    () =>
      VONIXX_PRODUCTS_CATALOG.filter((item) => stockMap[item.id] === 'acabando').length,
    [stockMap]
  );

  const filteredCatalog = useMemo(
    () =>
      filterProductsCatalog(VONIXX_PRODUCTS_CATALOG, {
        query: catalogSearch,
        phFilter: catalogPhFilter,
      }),
    [catalogSearch, catalogPhFilter]
  );

  const filteredEquipment = useMemo(
    () =>
      filterEquipmentCatalog(EQUIPMENT_CATALOG, {
        query: equipmentSearch,
        areaFilter: equipmentAreaFilter,
      }),
    [equipmentSearch, equipmentAreaFilter]
  );

  const toggleTab = (tab: Exclude<ActiveToolTab, null>) => {
    onSelectTool(activeTool === tab ? null : tab);
  };

  const cardSurface = workshopMode
    ? 'bg-[#0a0a0c] border-zinc-700'
    : 'bg-[#18181b]/90 border-[#27272a]';

  const tilePadding = workshopMode ? 'p-4 sm:p-5' : 'p-3 sm:p-3.5';

  const renderTile = (opts: {
    tab: Exclude<ActiveToolTab, null>;
    kicker: string;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    accent?: 'blue' | 'amber' | 'emerald';
    highlightActive?: boolean;
  }) => {
    const isActive = activeTool === opts.tab || opts.highlightActive;
    const accent = opts.accent ?? 'blue';
    const activeBorder =
      accent === 'amber'
        ? 'bg-amber-500/15 border-amber-500 text-zinc-100'
        : accent === 'emerald'
        ? 'bg-emerald-500/15 border-emerald-500 text-zinc-100'
        : 'bg-blue-600/15 border-blue-500 text-zinc-100';
    const kickerColor =
      accent === 'amber'
        ? 'text-amber-400'
        : accent === 'emerald'
        ? 'text-emerald-400'
        : 'text-blue-400';

    return (
      <button
        key={opts.tab}
        type="button"
        onClick={() => toggleTab(opts.tab)}
        aria-expanded={activeTool === opts.tab}
        className={`flex flex-col justify-between ${tilePadding} rounded-xl border text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
          isActive ? activeBorder : `${cardSurface} hover:border-zinc-600 text-zinc-200`
        }`}
      >
        <div className="flex items-center justify-between gap-2 w-full mb-1">
          <span
            className={`text-[11px] sm:text-xs font-semibold whitespace-nowrap truncate tabular-nums ${kickerColor}`}
          >
            {opts.kicker}
          </span>
          {opts.icon}
        </div>
        <div
          className={`${
            workshopMode ? 'text-sm sm:text-base' : 'text-xs sm:text-sm'
          } font-bold text-zinc-100 whitespace-nowrap truncate`}
        >
          {opts.title}
        </div>
        <div className="text-[11px] sm:text-xs text-zinc-400 whitespace-nowrap truncate mt-0.5">
          {opts.subtitle}
        </div>
      </button>
    );
  };

  return (
    <section
      aria-label="Central de Ferramentas da Oficina"
      className="w-full max-w-7xl mx-auto px-4 sm:px-6 mb-6"
    >
      {/* Clean 3-Group Hub Switcher + Modo Oficina (Luvas / OLED) Toggle */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2.5 sm:gap-3 mb-3">
        <div
          role="tablist"
          aria-label="Grupos de Ferramentas da Oficina"
          className="grid grid-cols-3 sm:inline-flex items-center p-1 rounded-xl bg-[#18181b] border border-[#27272a] w-full sm:w-auto gap-1"
        >
          {(
            [
              { id: 'box', label: 'Execução no Box (6)', mobileLabel: 'No Box (6)' },
              { id: 'diagnostico', label: 'Diagnóstico & Estoque (6)', mobileLabel: 'Diagnóstico (6)' },
              { id: 'guias', label: 'Guias & Treinamento (4)', mobileLabel: 'Guias (4)' },
            ] as const
          ).map((grp) => (
            <button
              key={grp.id}
              type="button"
              role="tab"
              aria-selected={activeGroup === grp.id}
              onClick={() => setActiveGroup(grp.id)}
              className={`${
                workshopMode ? 'px-2.5 sm:px-4 py-2.5 text-xs sm:text-sm' : 'px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs'
              } rounded-lg font-bold transition-colors cursor-pointer whitespace-nowrap text-center tabular-nums ${
                activeGroup === grp.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              <span className="sm:hidden">{grp.mobileLabel}</span>
              <span className="hidden sm:inline">{grp.label}</span>
            </button>
          ))}
        </div>

        {/* Item 5: Modo Oficina / Dark OLED + Botões Grandes para Luvas */}
        <button
          type="button"
          onClick={onToggleWorkshopMode}
          aria-pressed={workshopMode}
          className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 w-full sm:w-auto ${
            workshopMode
              ? 'bg-amber-500 text-zinc-950 border-amber-400 shadow-sm'
              : 'bg-[#18181b] border-[#27272a] text-zinc-300 hover:border-zinc-600 hover:text-zinc-100'
          }`}
        >
          <Moon className={`w-3.5 h-3.5 ${workshopMode ? 'fill-zinc-950' : 'text-amber-400'}`} />
          <span>{workshopMode ? 'Modo Oficina (Luvas OLED): ON' : 'Modo Oficina (Luvas)'}</span>
        </button>
      </div>

      {/* Active Group Tool Tiles (Clean 2-3 col / 6 col grid — never crowded) */}
      {activeGroup === 'box' && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {renderTile({
            tab: 'car-map',
            kicker: 'Esquema Visual',
            title: 'Mapa do Carro',
            subtitle: 'Pontos clicáveis por área',
            icon: <MapPin className="w-4 h-4 text-blue-400 shrink-0" />,
          })}
          {renderTile({
            tab: 'damage-inspection',
            kicker: 'Entrada',
            title: 'Mapa de Avarias',
            subtitle: 'Marcar riscos e amassados',
            icon: <ClipboardCheck className="w-4 h-4 text-blue-400 shrink-0" />,
          })}
          {renderTile({
            tab: 'wash-order',
            kicker: `Checklist · ${washProgress.completedCount}/${washProgress.totalSteps}`,
            title: 'Ordem de Lavagem',
            subtitle: `${washProgress.percentage}% concluído`,
            icon: <CheckSquare className="w-4 h-4 text-blue-400 shrink-0" />,
          })}
          {renderTile({
            tab: 'safety-timer',
            kicker: timerRunning
              ? `Rodando · ${formatTimerSeconds(timerRemaining)}`
              : 'Segurança',
            title: 'Alertas & Cronômetro',
            subtitle: 'Misturas, regras e timer',
            icon: <Timer className="w-4 h-4 text-amber-400 shrink-0" />,
            accent: 'amber',
            highlightActive: timerRunning,
          })}
          {renderTile({
            tab: 'calculator',
            kicker: 'Proporções',
            title: 'Calculadora Diluição',
            subtitle: '1:5 · 1:10 · 1:20 · 1:400',
            icon: <Beaker className="w-4 h-4 text-blue-400 shrink-0" />,
          })}
          {renderTile({
            tab: 'workbench',
            kicker: `Favoritos · ${favoriteIds.length}`,
            title: 'Minha Bancada',
            subtitle: onlyFavorites ? 'Filtro ativo' : 'Itens do carro de hoje',
            icon: (
              <Star
                className={`w-4 h-4 shrink-0 ${
                  favoriteIds.length > 0 ? 'text-amber-400 fill-amber-400' : 'text-zinc-500'
                }`}
              />
            ),
            accent: 'amber',
            highlightActive: onlyFavorites,
          })}
        </div>
      )}

      {activeGroup === 'diagnostico' && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {renderTile({
            tab: 'stain-finder',
            kicker: 'Qual Produto Usar?',
            title: 'Diagnóstico Manchas',
            subtitle: 'Chuva ácida, piche, pneu...',
            icon: <Sparkles className="w-4 h-4 text-blue-400 shrink-0" />,
          })}
          {renderTile({
            tab: 'combo-simulator',
            kicker: 'Pacotes',
            title: 'Simulador de Combos',
            subtitle: 'Simples, Motor, Interna',
            icon: <Layers className="w-4 h-4 text-blue-400 shrink-0" />,
          })}
          {renderTile({
            tab: 'protection-selector',
            kicker: 'Comparativo',
            title: 'Proteção & Brilho',
            subtitle: 'Ceras, Selantes e 9H',
            icon: <Shield className="w-4 h-4 text-blue-400 shrink-0" />,
          })}
          {renderTile({
            tab: 'surface-matrix',
            kicker: 'Pode / Não Pode',
            title: 'Matriz Superfícies',
            subtitle: 'Black Piano, telas, couro',
            icon: <Grid3X3 className="w-4 h-4 text-amber-400 shrink-0" />,
            accent: 'amber',
          })}
          {renderTile({
            tab: 'products',
            kicker: '28 Quím. · 24 Equip.',
            title: 'Catálogo Visual',
            subtitle: 'Fotos reais e funções',
            icon: <BookOpen className="w-4 h-4 text-blue-400 shrink-0" />,
          })}
          {renderTile({
            tab: 'inventory',
            kicker: lowStockCount > 0 ? `${lowStockCount} acabando` : 'Estoque em dia',
            title: 'Estoque & Compras',
            subtitle: 'Cheio, Metade, Acabando',
            icon: <PackageCheck className="w-4 h-4 text-emerald-400 shrink-0" />,
            accent: lowStockCount > 0 ? 'amber' : 'emerald',
          })}
        </div>
      )}

      {activeGroup === 'guias' && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {renderTile({
            tab: 'tools-guide',
            kicker: 'Cores & Graus',
            title: 'Bicos, Pincéis & Panos',
            subtitle: 'Microfibras, cerdas e bicos',
            icon: <Palette className="w-4 h-4 text-blue-400 shrink-0" />,
          })}
          {renderTile({
            tab: 'epi-safety',
            kicker: 'Saúde no Box',
            title: 'EPIs & 1º Socorros',
            subtitle: 'Luvas, óculos e respingos',
            icon: <ShieldPlus className="w-4 h-4 text-emerald-400 shrink-0" />,
            accent: 'emerald',
          })}
          {renderTile({
            tab: 'glossary',
            kicker: 'Dicionário',
            title: 'Glossário Técnico',
            subtitle: 'Snow Foam, APC, SiO2...',
            icon: <BookMarked className="w-4 h-4 text-blue-400 shrink-0" />,
          })}
          {renderTile({
            tab: 'quiz',
            kicker: '10 Questões',
            title: 'Modo Quiz Técnico',
            subtitle: 'Treinamento com gabarito',
            icon: <GraduationCap className="w-4 h-4 text-amber-400 shrink-0" />,
            accent: 'amber',
          })}
        </div>
      )}

      {/* Active Tool Expanded Interactive Workspace */}
      {activeTool !== null && (
        <div
          role="region"
          aria-label="Painel de Ferramenta Ativa"
          className={`mt-4 rounded-2xl border border-[#27272a] p-5 sm:p-6 shadow-2xl ${
            workshopMode ? 'bg-[#09090b]' : 'bg-[#18181b]'
          }`}
        >
          {/* NEW TOOL 1: MAPA INTERATIVO DO CARRO */}
          {activeTool === 'car-map' && (
            <CarInteractiveMap
              onClose={() => onSelectTool(null)}
              favoriteIds={favoriteIds}
              onToggleFavorite={onToggleFavorite}
              onJumpToProcedure={onJumpToProcedure}
              workshopMode={workshopMode}
            />
          )}

          {/* NEW TOOL 10: INSPEÇÃO DE ENTRADA (MAPA DE AVARIAS) */}
          {activeTool === 'damage-inspection' && (
            <DamageInspectionTool
              onClose={() => onSelectTool(null)}
              workshopMode={workshopMode}
            />
          )}

          {/* NEW TOOL 3: ALERTAS DE SEGURANÇA, MISTURAS, REGRAS DE OURO E CRONÔMETRO */}
          {activeTool === 'safety-timer' && (
            <SafetyTimerTool
              onClose={() => onSelectTool(null)}
              activePreset={activeTimerPreset}
              remainingSeconds={timerRemaining}
              isRunning={timerRunning}
              soundEnabled={timerSoundEnabled}
              onSelectPreset={onSelectTimerPreset}
              onToggleRun={onToggleTimerRun}
              onResetTimer={onResetTimer}
              onToggleSound={onToggleTimerSound}
              workshopMode={workshopMode}
            />
          )}

          {/* NEW TOOL 4: GUIA DE DIAGNÓSTICO DE MANCHAS */}
          {activeTool === 'stain-finder' && (
            <StainDiagnosisTool
              onClose={() => onSelectTool(null)}
              onJumpToProcedure={onJumpToProcedure}
              workshopMode={workshopMode}
            />
          )}

          {/* NEW TOOL 7: SELETOR DE PROTEÇÃO E DURABILIDADE */}
          {activeTool === 'protection-selector' && (
            <ProtectionSelectorTool
              onClose={() => onSelectTool(null)}
              workshopMode={workshopMode}
            />
          )}

          {/* NEW TOOL 8: SIMULADOR DE COMBOS DE LAVAGEM */}
          {activeTool === 'combo-simulator' && (
            <ComboSimulatorTool
              onClose={() => onSelectTool(null)}
              onApplyComboToWorkbench={onApplyComboToWorkbench}
              workshopMode={workshopMode}
            />
          )}

          {/* NEW TOOL 12: TABELA DE COMPATIBILIDADE DE SUPERFÍCIES */}
          {activeTool === 'surface-matrix' && (
            <SurfaceCompatibilityTool onClose={() => onSelectTool(null)} />
          )}

          {/* NEW TOOL 6: GUIA DE BICOS, PINCÉIS E MICROFIBRAS */}
          {activeTool === 'tools-guide' && (
            <ToolsHardwareGuide
              onClose={() => onSelectTool(null)}
              workshopMode={workshopMode}
            />
          )}

          {/* NEW TOOL 11: GUIA DE EPIs E PRIMEIROS SOCORROS */}
          {activeTool === 'epi-safety' && (
            <EpiFirstAidTool onClose={() => onSelectTool(null)} />
          )}

          {/* NEW TOOL 9: GLOSSÁRIO RÁPIDO */}
          {activeTool === 'glossary' && (
            <GlossaryTool
              onClose={() => onSelectTool(null)}
              workshopMode={workshopMode}
            />
          )}

          {/* NEW TOOL 13: MODO QUIZ / TREINAMENTO RÁPIDO */}
          {activeTool === 'quiz' && (
            <QuizTrainingTool
              onClose={() => onSelectTool(null)}
              workshopMode={workshopMode}
            />
          )}

          {/* NEW TOOL 14: LISTA DE COMPRAS E CONTROLE DE ESTOQUE */}
          {activeTool === 'inventory' && (
            <InventoryShoppingTool
              onClose={() => onSelectTool(null)}
              stockMap={stockMap}
              onChangeStock={onChangeStock}
              workshopMode={workshopMode}
            />
          )}

          {/* EXISTING: CATÁLOGO VISUAL PRODUTOS (28) & EQUIPAMENTOS (24) */}
          {activeTool === 'products' && (
            <div>
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 mb-5 border-b border-[#27272a]">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-zinc-100 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-blue-400 shrink-0" />
                    Guia Visual — Produtos Vonixx & Equipamentos
                  </h2>
                  <p className="text-sm text-zinc-400 mt-0.5">
                    Consulte rapidamente as fotos reais e para que serve cada produto Vonixx, escova, pincel e equipamento.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div
                    role="tablist"
                    aria-label="Alternar entre Produtos Vonixx e Equipamentos"
                    className="inline-flex items-center p-1 rounded-xl bg-[#09090b] border border-[#27272a]"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={catalogMode === 'products'}
                      onClick={() => setCatalogMode('products')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                        catalogMode === 'products'
                          ? 'bg-blue-600 text-white'
                          : 'text-zinc-400 hover:text-zinc-100'
                      }`}
                    >
                      Produtos Vonixx (28)
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={catalogMode === 'equipment'}
                      onClick={() => setCatalogMode('equipment')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                        catalogMode === 'equipment'
                          ? 'bg-blue-600 text-white'
                          : 'text-zinc-400 hover:text-zinc-100'
                      }`}
                    >
                      Equipamentos & Escovas (24)
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectTool(null)}
                    aria-label="Fechar Guia Visual"
                    className="p-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {catalogMode === 'products' ? (
                <>
                  <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 mb-5">
                    <div className="relative flex-1 max-w-md">
                      <Search
                        aria-hidden="true"
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400 pointer-events-none"
                      />
                      <input
                        type="search"
                        value={catalogSearch}
                        onChange={(e) => setCatalogSearch(e.target.value)}
                        aria-label="Filtrar produto Vonixx por nome ou função"
                        placeholder='Ex: "plástico", "pneu", "vidro", "v-floc", "couro"...'
                        className="w-full pl-10 pr-9 py-2.5 rounded-lg bg-[#09090b] border border-[#27272a] text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-blue-500"
                      />
                      {catalogSearch && (
                        <button
                          type="button"
                          onClick={() => setCatalogSearch('')}
                          aria-label="Limpar busca de produtos"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-100 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                      {PH_FILTERS.map((f) => {
                        const isActive = catalogPhFilter === f.id;
                        return (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setCatalogPhFilter(f.id)}
                            className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                              isActive
                                ? 'bg-blue-600 text-white'
                                : 'bg-[#09090b] border border-[#27272a] text-zinc-400 hover:text-zinc-100 hover:border-zinc-700'
                            }`}
                          >
                            {f.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {filteredCatalog.length === 0 ? (
                    <div className="p-8 rounded-xl bg-[#09090b] border border-[#27272a] text-center">
                      <p className="text-sm font-bold text-zinc-200">
                        Nenhum produto encontrado para &ldquo;{catalogSearch}&rdquo;
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setCatalogSearch('');
                          setCatalogPhFilter('all');
                        }}
                        className="mt-3 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white cursor-pointer"
                      >
                        Ver todos os 28 produtos
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                      {filteredCatalog.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-start gap-3.5 p-3.5 rounded-xl bg-[#09090b] border border-[#27272a] hover:border-zinc-700 transition-colors"
                        >
                          <VonixxBottleMockup product={item} size="md" />
                          <div className="min-w-0 flex-1 flex flex-col justify-between h-full">
                            <div>
                              <h3 className="text-sm font-extrabold text-zinc-100 leading-snug">
                                {item.name}
                              </h3>
                              <div className="text-xs font-bold text-blue-300 mt-1 leading-snug">
                                O que faz:{' '}
                                <span className="text-zinc-100 font-semibold">
                                  {item.quickAction}
                                </span>
                              </div>
                              <div className="text-[11px] text-zinc-400 mt-1">
                                <strong className="text-zinc-300">Onde usar:</strong>{' '}
                                {item.whereToUse}
                              </div>
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] mt-1.5">
                                <span className={`font-bold ${getPhColorClass(item.phType)}`}>
                                  {item.phLabel}
                                </span>
                                <span className="text-zinc-600" aria-hidden="true">
                                  ·
                                </span>
                                <span className="font-mono text-amber-400 tabular-nums">
                                  {item.dilution}
                                </span>
                              </div>
                              <p className="text-[11px] text-zinc-400 mt-1.5 leading-relaxed">
                                {item.role}
                              </p>
                            </div>
                            <div className="mt-2.5 pt-2 border-t border-zinc-800/80 flex items-center justify-between gap-2">
                              <span className="text-[11px] text-zinc-500 truncate">
                                {item.relatedCategory}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  onJumpToProcedure(item.relatedProcedureId, item.name)
                                }
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-400 hover:text-blue-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                              >
                                <span>Ver protocolo</span>
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 mb-5">
                    <div className="relative flex-1 max-w-md">
                      <Search
                        aria-hidden="true"
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400 pointer-events-none"
                      />
                      <input
                        type="search"
                        value={equipmentSearch}
                        onChange={(e) => setEquipmentSearch(e.target.value)}
                        aria-label="Filtrar equipamento ou escova por nome ou área"
                        placeholder='Ex: "caixa de roda", "roda", "motor", "estofado", "extratora"...'
                        className="w-full pl-10 pr-9 py-2.5 rounded-lg bg-[#09090b] border border-[#27272a] text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-blue-500"
                      />
                      {equipmentSearch && (
                        <button
                          type="button"
                          onClick={() => setEquipmentSearch('')}
                          aria-label="Limpar busca de equipamentos"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-100 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                      {EQUIPMENT_AREAS.map((area) => {
                        const isActive = equipmentAreaFilter === area;
                        return (
                          <button
                            key={area}
                            type="button"
                            onClick={() => setEquipmentAreaFilter(area)}
                            className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                              isActive
                                ? 'bg-blue-600 text-white'
                                : 'bg-[#09090b] border border-[#27272a] text-zinc-400 hover:text-zinc-100 hover:border-zinc-700'
                            }`}
                          >
                            {area === 'Todos' ? `Todos (${EQUIPMENT_CATALOG.length})` : area}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {filteredEquipment.length === 0 ? (
                    <div className="p-8 rounded-xl bg-[#09090b] border border-[#27272a] text-center">
                      <p className="text-sm font-bold text-zinc-200">
                        Nenhum equipamento encontrado para &ldquo;{equipmentSearch}&rdquo;
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setEquipmentSearch('');
                          setEquipmentAreaFilter('Todos');
                        }}
                        className="mt-3 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white cursor-pointer"
                      >
                        Ver todos os {EQUIPMENT_CATALOG.length} equipamentos
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                      {filteredEquipment.map((eq) => (
                        <div
                          key={eq.id}
                          className="flex items-start gap-3.5 p-3.5 rounded-xl bg-[#09090b] border border-[#27272a] hover:border-zinc-700 transition-colors"
                        >
                          <EquipmentThumbnail equipment={eq} size="lg" />
                          <div className="min-w-0 flex-1">
                            <span className="text-[11px] font-semibold text-amber-400">
                              {eq.area}
                            </span>
                            <h3 className="text-sm font-extrabold text-zinc-100 leading-snug mt-0.5">
                              {eq.name}
                            </h3>
                            <p className="text-xs text-zinc-300 mt-1.5 leading-relaxed">
                              <strong className="text-blue-300">Para que serve:</strong>{' '}
                              {eq.usage}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* EXISTING: CALCULADORA DE DILUIÇÃO */}
          {activeTool === 'calculator' && (
            <div>
              <div className="flex items-start justify-between gap-4 pb-4 mb-5 border-b border-[#27272a]">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-zinc-100">
                    Calculadora de Diluição Vonixx
                  </h2>
                  <p className="text-sm text-zinc-400 mt-0.5">
                    Informe o volume total do borrifador, Snow Foam ou balde em ml e selecione a proporção desejada.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectTool(null)}
                  aria-label="Fechar Calculadora de Diluição"
                  className="p-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                <div className="lg:col-span-7 space-y-5">
                  <div>
                    <label
                      htmlFor="dilution-volume-input"
                      className="block text-xs font-semibold text-zinc-300 mb-2"
                    >
                      1. Volume do Frasco / Snow Foam / Balde (ml)
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="relative flex-1 min-w-[160px]">
                        <input
                          id="dilution-volume-input"
                          type="number"
                          min={50}
                          max={50000}
                          step={50}
                          value={volumeInput}
                          onChange={(e) => setVolumeInput(e.target.value)}
                          placeholder="Ex: 1000"
                          className="w-full px-4 py-2.5 rounded-lg bg-[#09090b] border border-[#27272a] text-zinc-100 font-mono text-base font-bold tabular-nums focus:outline-none focus:border-blue-500"
                        />
                        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-mono text-zinc-400">
                          ml
                        </span>
                      </div>

                      {VOLUME_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setVolumeInput(String(preset))}
                          className={`px-3 py-2.5 rounded-lg text-xs font-mono font-semibold tabular-nums transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            Number(volumeInput) === preset
                              ? 'bg-blue-600 text-white'
                              : 'bg-[#09090b] border border-[#27272a] text-zinc-300 hover:border-zinc-700'
                          }`}
                        >
                          {preset} ml
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-zinc-300 mb-2">
                      2. Escolha a Proporção de Diluição
                    </span>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {DILUTION_RATIOS.map((item) => {
                        const isSelected = selectedDenominator === item.denominator;
                        return (
                          <button
                            key={item.ratio}
                            type="button"
                            onClick={() => setSelectedDenominator(item.denominator)}
                            className={`px-3 py-2.5 rounded-lg font-mono text-sm font-bold tabular-nums transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                              isSelected
                                ? 'bg-blue-600 text-white shadow-sm'
                                : 'bg-[#09090b] border border-[#27272a] text-zinc-300 hover:border-zinc-700'
                            }`}
                          >
                            {item.ratio}
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-xs text-zinc-400 mt-2.5">
                      <strong className="text-zinc-200">{activeRatioMeta.label}:</strong>{' '}
                      {activeRatioMeta.commonUse}
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-5 flex flex-col justify-between p-5 rounded-xl bg-[#09090b] border border-[#27272a]">
                  <div>
                    <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
                      <span>Resultado para {numericVolume} ml</span>
                      <span className="font-mono tabular-nums text-blue-400">
                        Proporção {dilutionResult.ratio} ({dilutionResult.productPercentage}% produto)
                      </span>
                    </div>

                    <div
                      data-testid="dilution-result-banner"
                      className="p-4 rounded-lg bg-blue-600/10 border border-blue-500/30 text-center my-2"
                    >
                      <p className="text-base sm:text-lg font-extrabold text-zinc-100 tabular-nums">
                        {dilutionResult.formattedSummary}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mt-4">
                      <div className="p-3 rounded-lg bg-[#18181b] border border-[#27272a]">
                        <div className="text-xs text-amber-400 font-medium">Produto Vonixx</div>
                        <div className="text-xl font-extrabold font-mono tabular-nums text-zinc-100 mt-0.5">
                          {String(dilutionResult.productMl).replace('.', ',')} ml
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-[#18181b] border border-[#27272a]">
                        <div className="text-xs text-blue-400 font-medium">Água Limpa</div>
                        <div className="text-xl font-extrabold font-mono tabular-nums text-zinc-100 mt-0.5">
                          {String(dilutionResult.waterMl).replace('.', ',')} ml
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#27272a]">
                    <div className="h-3 w-full rounded-full bg-blue-950/60 overflow-hidden flex">
                      <div
                        className="h-full bg-amber-500 transition-all duration-150"
                        style={{
                          width: `${Math.max(4, Math.min(95, dilutionResult.productPercentage))}%`,
                        }}
                        title="Fração de Produto"
                      />
                      <div className="h-full flex-1 bg-blue-500/60" title="Fração de Água" />
                    </div>
                    <div className="flex justify-between text-[11px] text-zinc-400 mt-1.5 font-mono tabular-nums">
                      <span>Dica: Coloque a água primeiro no frasco para evitar espumação excessiva</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ITEM 2: CHECKLIST DE SERVIÇO (ORDEM IDEAL DE LAVAGEM) */}
          {activeTool === 'wash-order' && (
            <div>
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 mb-5 border-b border-[#27272a]">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-zinc-100">
                    Checklist de Serviço — Ordem Ideal de Lavagem
                  </h2>
                  <p className="text-sm text-zinc-400 mt-0.5">
                    Sequência técnica profissional para evitar retrabalho. Marque cada etapa concluída e clique em Resetar para o próximo carro.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onResetWashSteps}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#09090b] border border-[#27272a] text-zinc-200 hover:border-zinc-600 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Resetar para Próximo Carro
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectTool(null)}
                    aria-label="Fechar Ordem Ideal de Lavagem"
                    className="p-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="mb-5 p-4 rounded-xl bg-[#09090b] border border-[#27272a]">
                <div className="flex items-center justify-between text-xs font-semibold mb-2">
                  <span className="text-zinc-300">Progresso do Veículo Atual</span>
                  <span className="font-mono tabular-nums text-blue-400">
                    {washProgress.completedCount} de {washProgress.totalSteps} etapas ({washProgress.percentage}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full bg-blue-500 transition-all duration-150"
                    style={{ width: `${washProgress.percentage}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {WASH_ORDER_STEPS.map((step) => {
                  const isCompleted = completedWashSteps.includes(step.id);
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => onToggleWashStep(step.id)}
                      aria-pressed={isCompleted}
                      className={`flex items-start gap-3.5 ${
                        workshopMode ? 'p-5' : 'p-4'
                      } rounded-xl border text-left transition-all cursor-pointer ${
                        isCompleted
                          ? 'bg-blue-950/25 border-blue-500/40 text-zinc-300'
                          : 'bg-[#09090b] border-[#27272a] hover:border-zinc-700 text-zinc-100'
                      }`}
                    >
                      <div
                        className={`mt-0.5 w-6 h-6 rounded-md flex items-center justify-center shrink-0 font-mono text-xs font-bold transition-colors ${
                          isCompleted
                            ? 'bg-blue-600 text-white'
                            : 'bg-[#18181b] border border-zinc-700 text-zinc-400'
                        }`}
                      >
                        {isCompleted ? <Check className="w-4 h-4" /> : step.id}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-sm font-bold ${
                              isCompleted ? 'line-through text-zinc-400' : 'text-zinc-100'
                            }`}
                          >
                            {step.id}. {step.title}
                          </span>
                          <span className="text-xs text-zinc-400 whitespace-nowrap shrink-0">
                            {step.zone}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                          {step.reason}
                        </p>
                        <p className="text-[11px] text-blue-400 mt-1.5 font-medium">
                          Linha Vonixx: {step.recommendedProducts}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* EXISTING: MINHA BANCADA */}
          {activeTool === 'workbench' && (
            <div>
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 mb-5 border-b border-[#27272a]">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-zinc-100 flex items-center gap-2">
                    <Star className="w-5 h-5 text-amber-400 fill-amber-400 shrink-0" />
                    Minha Bancada (Procedimentos & Produtos do Veículo do Dia)
                  </h2>
                  <p className="text-sm text-zinc-400 mt-0.5">
                    Toque na estrela nos cards ou carregue um Combo pronto para separar os produtos Vonixx que serão utilizados hoje.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={onToggleOnlyFavorites}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      onlyFavorites
                        ? 'bg-amber-500 text-zinc-950'
                        : 'bg-[#09090b] border border-[#27272a] text-zinc-200 hover:border-zinc-600'
                    }`}
                  >
                    <Filter className="w-3.5 h-3.5" />
                    {onlyFavorites ? 'Mostrando Apenas Minha Bancada' : 'Filtrar Apenas Minha Bancada'}
                  </button>

                  {favoriteIds.length > 0 && (
                    <button
                      type="button"
                      onClick={onClearFavorites}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#09090b] border border-[#27272a] text-zinc-300 hover:text-red-400 hover:border-red-500/40 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Limpar Bancada
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onSelectTool(null)}
                    aria-label="Fechar Minha Bancada"
                    className="p-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {favoriteIds.length === 0 ? (
                <div className="p-8 rounded-xl bg-[#09090b] border border-[#27272a] text-center">
                  <p className="text-base font-bold text-zinc-200">
                    Sua bancada do dia ainda está vazia
                  </p>
                  <p className="text-xs text-zinc-400 max-w-md mx-auto mt-1">
                    Clique na estrela (&ldquo;Na Bancada&rdquo;) em qualquer card abaixo ou use o Simulador de Combos para carregar um pacote completo.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-5 space-y-2.5">
                    <h3 className="text-xs font-semibold text-zinc-400">
                      Etapas Selecionadas ({workbenchSummary.selectedProcedures.length})
                    </h3>
                    {workbenchSummary.selectedProcedures.map((proc) => {
                      const level = cardSoilLevels[proc.id] ?? 'light';
                      return (
                        <div
                          key={proc.id}
                          className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#09090b] border border-[#27272a]"
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-zinc-100 truncate">
                              0{proc.number}. {proc.title}
                            </div>
                            <div className="text-xs text-zinc-400 mt-0.5">
                              Modo ativo:{' '}
                              <span
                                className={
                                  level === 'heavy'
                                    ? 'text-red-400 font-medium'
                                    : 'text-emerald-400 font-medium'
                                }
                              >
                                {level === 'heavy'
                                  ? '🔴 Muito Sujo (Pesada)'
                                  : '🟢 Pouco Sujo (Manutenção)'}
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onToggleFavorite(proc.id)}
                            aria-label={`Remover ${proc.title} da bancada`}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <div className="lg:col-span-7 space-y-4">
                    <div>
                      <h3 className="text-xs font-semibold text-zinc-400 mb-2 flex items-center gap-1.5">
                        <Droplets className="w-3.5 h-3.5 text-blue-400" />
                        Produtos Vonixx para Separar ({workbenchSummary.uniqueProducts.length})
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {workbenchSummary.uniqueProducts.map((prod) => (
                          <div
                            key={prod.name}
                            className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#09090b] border border-[#27272a]"
                          >
                            <VonixxBottleMockup product={prod} size="sm" />
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-zinc-100 truncate">
                                {prod.name}
                              </div>
                              <div className="text-[11px] text-zinc-400 truncate">
                                {prod.phLabel}
                              </div>
                              <div className="text-[11px] font-mono text-amber-400 tabular-nums">
                                {prod.dilution}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xs font-semibold text-zinc-400 mb-2 flex items-center gap-1.5">
                        <Wrench className="w-3.5 h-3.5 text-amber-400" />
                        Equipamentos Necessários ({workbenchSummary.uniqueEquipments.length})
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {workbenchSummary.uniqueEquipments.map((eq) => (
                          <div
                            key={eq.id}
                            className="flex items-center gap-2.5 p-2 rounded-lg bg-[#09090b] border border-[#27272a]"
                          >
                            <EquipmentThumbnail equipment={eq} size="sm" />
                            <span className="text-xs font-semibold text-zinc-200 leading-tight">
                              {eq.name}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
