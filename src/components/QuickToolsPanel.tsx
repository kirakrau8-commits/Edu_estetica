import React, { useState, useMemo, useEffect } from 'react';
import {
  Beaker,
  CheckSquare,
  RotateCcw,
  Check,
  X,
  Wrench,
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
  Camera,
  Lightbulb,
  Flame,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  DILUTION_RATIOS,
  WASH_ORDER_STEPS,
  VONIXX_PRODUCTS_CATALOG,
  EQUIPMENT_CATALOG,
  EQUIPMENT_AREAS,
  EquipmentArea,
  PhType,
  SoilLevel,
} from '../data/vonixxDatabase';
import {
  ChemicalTimerPreset,
  PRO_TECHNIQUES_LIST,
  StockStatus,
} from '../data/workshopData';
import { BrandTierId } from '../data/brandComparisonData';
import { PRO_DETAILER_CATALOG } from '../data/proDetailerCatalog';
import {
  calculateDilution,
  calculateWashProgress,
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
import { OfficialPhotosGallery } from './tools/OfficialPhotosGallery';
import { ProTechniquesTool } from './tools/ProTechniquesTool';
import { ProDetailerCatalogTool } from './tools/ProDetailerCatalogTool';
import { MyWorkbenchTool } from './tools/MyWorkbenchTool';
import { ProductComparatorTool } from './tools/ProductComparatorTool';
import { GuidedStepFlowTool } from './tools/GuidedStepFlowTool';
import { InspectionLightTool } from './tools/InspectionLightTool';
import { PostServiceAndEmergencyTool } from './tools/PostServiceAndEmergencyTool';
import { HeadlightPolishTool } from './tools/HeadlightPolishTool';
import { WorkbenchAiChat } from './tools/WorkbenchAiChat';
import { ProductActionLinks } from './ProductActionLinks';
import { WorkspaceViewId } from '../data/navigationTree';
import {
  CustomDetailingProduct,
  customProductToVonixxItem,
  ExtendedVonixxCatalogItem,
} from '../utils/customProductsLogic';
import { DETTAGLI_PRODUCTS } from '../data/dettagliDatabase';

type ToolGroup = 'box' | 'diagnostico' | 'guias';

interface QuickToolsPanelProps {
  activeTool: ActiveToolTab;
  onSelectTool: (tool: ActiveToolTab) => void;
  completedWashSteps: number[];
  onToggleWashStep: (stepId: number) => void;
  onResetWashSteps: () => void;
  favoriteIds: string[];
  onToggleFavorite: (procId: string) => void;
  onJumpToProcedure: (procedureId: string, productName: string) => void;
  onApplyComboToWorkbench: (procedureIds: string[], soilPreset: SoilLevel) => void;
  workshopMode: boolean;
  onToggleWorkshopMode: () => void;
  stockMap: Record<string, StockStatus>;
  onChangeStock: (productId: string, status: StockStatus) => void;
  purchaseMap: Record<string, boolean>;
  onTogglePurchase: (productId: string) => void;
  // Shared live chemical timer props
  activeTimerPreset: ChemicalTimerPreset;
  timerRemaining: number;
  timerRunning: boolean;
  timerSoundEnabled: boolean;
  onSelectTimerPreset: (preset: ChemicalTimerPreset) => void;
  onQuickStartSeconds?: (seconds: number, label: string) => void;
  onToggleTimerRun: () => void;
  onResetTimer: () => void;
  onToggleTimerSound: () => void;
  selectedBrandTiers: Record<string, BrandTierId>;
  onSelectBrandTier: (procId: string, tier: BrandTierId) => void;
  hideHubGrid?: boolean;
  onOpenStrengthTopic?: (viewId: WorkspaceViewId) => void;
  // New Workbench / Notes / Presentation / Comparator props
  favoriteProductKeys?: string[];
  onToggleFavoriteProduct?: (productKey: string) => void;
  personalNotes?: Record<string, string>;
  onChangePersonalNote?: (key: string, note: string) => void;
  generalNotes?: string;
  onChangeGeneralNotes?: (value: string) => void;
  presentationMode?: boolean;
  compareKeys?: string[];
  onChangeCompareKeys?: (keys: string[]) => void;
  onAddToCompare?: (productKey: string) => void;
  customProducts?: CustomDetailingProduct[];
  onOpenAddProductModal?: () => void;
  onAddCustomProduct?: (product: CustomDetailingProduct) => void;
  onDeleteCustomProduct?: (id: string) => void;
  onNavigateToInventory?: () => void;
}

const VOLUME_PRESETS = [500, 1000, 1500, 2000, 5000];

const BASE_PH_FILTERS: { id: PhType | 'all'; label: string }[] = [
  { id: 'all', label: 'Todos' },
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
  'minha-bancada': 'box',
  'ai-assistant': 'box',
  'guided-flow': 'box',
  'product-comparator': 'diagnostico',
  'inspection-light': 'box',
  'post-service-emergency': 'guias',
  'damage-inspection': 'box',
  'wash-order': 'box',
  'safety-timer': 'box',
  calculator: 'box',
  'pro-techniques': 'box',
  'stain-finder': 'diagnostico',
  'combo-simulator': 'diagnostico',
  'protection-selector': 'diagnostico',
  'surface-matrix': 'diagnostico',
  products: 'diagnostico',
  'pro-catalog': 'guias',
  inventory: 'diagnostico',
  'tools-guide': 'guias',
  'epi-safety': 'guias',
  glossary: 'guias',
  quiz: 'guias',
  'real-gallery': 'guias',
  'headlight-polish': 'guias',
};

export const QuickToolsPanel: React.FC<QuickToolsPanelProps> = ({
  activeTool,
  onSelectTool,
  completedWashSteps,
  onToggleWashStep,
  onResetWashSteps,
  favoriteIds,
  onToggleFavorite,
  onJumpToProcedure,
  onApplyComboToWorkbench,
  workshopMode,
  onToggleWorkshopMode,
  stockMap,
  onChangeStock,
  purchaseMap,
  onTogglePurchase,
  activeTimerPreset,
  timerRemaining,
  timerRunning,
  timerSoundEnabled,
  onSelectTimerPreset,
  onQuickStartSeconds,
  onToggleTimerRun,
  onResetTimer,
  onToggleTimerSound,
  selectedBrandTiers,
  onSelectBrandTier,
  hideHubGrid = false,
  onOpenStrengthTopic,
  favoriteProductKeys = [],
  onToggleFavoriteProduct = () => undefined,
  personalNotes = {},
  onChangePersonalNote = () => undefined,
  generalNotes = '',
  onChangeGeneralNotes = () => undefined,
  presentationMode = false,
  compareKeys = [],
  onChangeCompareKeys = () => undefined,
  onAddToCompare = () => undefined,
  customProducts = [],
  onOpenAddProductModal,
  onAddCustomProduct,
  onDeleteCustomProduct,
  onNavigateToInventory,
}) => {
  const [activeGroup, setActiveGroup] = useState<ToolGroup>('box');
  const [volumeInput, setVolumeInput] = useState<string>('1000');
  const [selectedDenominator, setSelectedDenominator] = useState<number>(10);
  const [catalogMode, setCatalogMode] = useState<'pro-br' | 'products' | 'equipment'>('pro-br');
  const [catalogSearch, setCatalogSearch] = useState<string>('');
  const [catalogPhFilter, setCatalogPhFilter] = useState<PhType | 'all'>('all');
  const [catalogBrandFilter, setCatalogBrandFilter] = useState<'todas' | 'vonixx' | 'dettagli'>('todas');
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

  const allVonixxCatalog = useMemo<ExtendedVonixxCatalogItem[]>(() => {
    const customItems = customProducts.map(customProductToVonixxItem);
    return [...customItems, ...VONIXX_PRODUCTS_CATALOG, ...DETTAGLI_PRODUCTS];
  }, [customProducts]);

  const lowStockCount = useMemo(
    () =>
      allVonixxCatalog.filter((item) => stockMap[item.id] === 'acabando').length,
    [allVonixxCatalog, stockMap]
  );

  const filteredCatalog = useMemo(
    () => {
      const byBrand = allVonixxCatalog.filter((item) => {
        if (catalogBrandFilter === 'todas') return true;
        const isDettagli = (item.brand ?? '') === 'Dettagli';
        return catalogBrandFilter === 'dettagli' ? isDettagli : !isDettagli;
      });
      return filterProductsCatalog(byBrand, {
        query: catalogSearch,
        phFilter: catalogPhFilter,
      }) as ExtendedVonixxCatalogItem[];
    },
    [allVonixxCatalog, catalogSearch, catalogPhFilter, catalogBrandFilter]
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
      className={hideHubGrid ? 'w-full' : 'w-full max-w-7xl mx-auto px-4 sm:px-6 mb-6'}
    >
      {/* Clean 3-Group Hub Switcher + Modo Oficina (Luvas / OLED) Toggle */}
      {!hideHubGrid && (
      <>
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
              { id: 'guias', label: 'Guias & Catálogo 5L (6)', mobileLabel: 'Guias & 5L (6)' },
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
            kicker: 'Cupê 3D · 360°',
            title: 'Mapa 3D do Carro',
            subtitle: 'Gire em 360° e clique na área',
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
            tab: 'pro-techniques',
            kicker: `Macetes · ${PRO_TECHNIQUES_LIST.length} Técnicas`,
            title: 'Técnicas & Macetes',
            subtitle: 'V-Cut no vidro, Izer na lata...',
            icon: <Lightbulb className="w-4 h-4 text-amber-400 shrink-0" />,
            accent: 'amber',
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
            kicker: `${PRO_DETAILER_CATALOG.length} Pro 5L · ${VONIXX_PRODUCTS_CATALOG.length} Vonixx`,
            title: 'Catálogo Pro & Visual',
            subtitle: 'Galões 5L, fotos e reviews',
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
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {renderTile({
            tab: 'pro-catalog',
            kicker: `${PRO_DETAILER_CATALOG.length} Itens · 8 Marcas`,
            title: 'Catálogo Pro BR (5L)',
            subtitle: 'Sucesso no YouTube & Insta',
            icon: <Flame className="w-4 h-4 text-amber-400 shrink-0" />,
            accent: 'amber',
          })}
          {renderTile({
            tab: 'real-gallery',
            kicker: `${VONIXX_PRODUCTS_CATALOG.length} Fotos Oficiais`,
            title: 'Fotos Reais Vonixx',
            subtitle: 'Todos os frascos verdadeiros',
            icon: <Camera className="w-4 h-4 text-blue-400 shrink-0" />,
          })}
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
          {renderTile({
            tab: 'headlight-polish',
            kicker: 'Novo guia · Catálogo',
            title: 'Polimento de Faróis',
            subtitle: 'Produtos, etapas e equipamentos',
            icon: <Lightbulb className="w-4 h-4 text-amber-400 shrink-0" />,
            accent: 'amber',
          })}
        </div>
      )}

      </>
      )}

      {/* Active Tool Expanded Interactive Workspace */}
      {activeTool !== null && (
        <div
          key={activeTool}
          role="region"
          aria-label="Painel de Ferramenta Ativa"
          className={`view-fade-in ${hideHubGrid ? 'mt-0' : 'mt-4'} rounded-2xl border border-[#27272a] p-4 sm:p-6 shadow-xl ${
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
              onOpenStrengthTopic={onOpenStrengthTopic}
              hideCloseButton={hideHubGrid}
              workshopMode={workshopMode}
              selectedBrandTiers={selectedBrandTiers}
              onSelectBrandTier={onSelectBrandTier}
            />
          )}

          {/* NEW TOOL 10: FAVORITOS ("MINHA BANCADA") E ANOTAÇÕES PESSOAIS */}
          {activeTool === 'minha-bancada' && (
            <MyWorkbenchTool
              favoriteProcedureIds={favoriteIds}
              onToggleFavoriteProcedure={onToggleFavorite}
              favoriteProductKeys={favoriteProductKeys}
              onToggleFavoriteProduct={onToggleFavoriteProduct}
              personalNotes={personalNotes}
              onChangePersonalNote={onChangePersonalNote}
              generalNotes={generalNotes}
              onChangeGeneralNotes={onChangeGeneralNotes}
              presentationMode={presentationMode}
              workshopMode={workshopMode}
              onOpenView={(viewId) =>
                onOpenStrengthTopic ? onOpenStrengthTopic(viewId) : onSelectTool('car-map')
              }
              onJumpToProcedure={onJumpToProcedure}
              onAddToCompare={onAddToCompare}
            />
          )}

          {/* NEW TOOL 18: ASSISTENTE RÁPIDO DE BANCADA (CHAT IA GEMINI) */}
          {activeTool === 'ai-assistant' && (
            <WorkbenchAiChat
              mode="page"
              workshopMode={workshopMode}
              customProducts={customProducts}
              onAddCustomProduct={onAddCustomProduct}
              onOpenInventory={onNavigateToInventory}
            />
          )}

          {/* NEW TOOL 15: MODO PASSO A PASSO GUIADO (COM TIMER POR ETAPA) */}
          {activeTool === 'guided-flow' && (
            <GuidedStepFlowTool workshopMode={workshopMode} />
          )}

          {/* NEW TOOL 11: COMPARADOR LADO A LADO (X vs Y) */}
          {activeTool === 'product-comparator' && (
            <ProductComparatorTool
              selectedKeys={compareKeys}
              onChangeSelectedKeys={onChangeCompareKeys}
              workshopMode={workshopMode}
            />
          )}

          {/* NEW TOOL 17: LUZ DE INSPEÇÃO DE PINTURA (2700K / 4500K / 6500K) */}
          {activeTool === 'inspection-light' && (
            <InspectionLightTool workshopMode={workshopMode} />
          )}

          {/* NEW TOOL 19: PÓS-SERVIÇO (WHATSAPP) & KIT EMERGÊNCIA */}
          {activeTool === 'post-service-emergency' && (
            <PostServiceAndEmergencyTool workshopMode={workshopMode} />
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
              onQuickStartSeconds={onQuickStartSeconds}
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
              purchaseMap={purchaseMap}
              onTogglePurchase={onTogglePurchase}
              workshopMode={workshopMode}
              customProducts={customProducts}
              onOpenAddProductModal={onOpenAddProductModal}
              onDeleteCustomProduct={onDeleteCustomProduct}
            />
          )}

          {/* NEW TAB: GALERIA OFICIAL DE FOTOS REAIS VONIXX */}
          {activeTool === 'real-gallery' && (
            <OfficialPhotosGallery
              onClose={() => onSelectTool(null)}
              onJumpToProcedure={onJumpToProcedure}
              workshopMode={workshopMode}
            />
          )}

          {activeTool === 'headlight-polish' && (
            <HeadlightPolishTool
              onClose={() => onSelectTool(null)}
              workshopMode={workshopMode}
            />
          )}

          {/* NEW: CATÁLOGO PROFISSIONAL BR (GALÕES 5L & SUCESSOS DAS REDES) */}
          {activeTool === 'pro-catalog' && (
            <ProDetailerCatalogTool
              onClose={() => onSelectTool(null)}
              workshopMode={workshopMode}
              customProducts={customProducts}
              onOpenAddProductModal={onOpenAddProductModal}
              onDeleteCustomProduct={onDeleteCustomProduct}
            />
          )}

          {/* EXISTING: CATÁLOGO VISUAL PRODUTOS (PRO BR 5L + VONIXX 32 + EQUIPAMENTOS 24) */}
          {activeTool === 'products' && (
            <div>
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 mb-5 border-b border-[#27272a]">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-zinc-100 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-blue-400 shrink-0" />
                    Guia Visual — Catálogo Pro BR (5L), Linha Vonixx &amp; Equipamentos
                  </h2>
                  <p className="text-sm text-zinc-400 mt-0.5">
                    Consulte rapidamente os produtos mais usados por detailers no Brasil em galões 5L, toda a linha Vonixx e equipamentos com fotos reais.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div
                    role="tablist"
                    aria-label="Alternar entre Catálogo Pro BR 5L, Produtos Vonixx e Equipamentos"
                    className="inline-flex flex-wrap items-center p-1 rounded-xl bg-[#09090b] border border-[#27272a] gap-1"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={catalogMode === 'pro-br'}
                      onClick={() => setCatalogMode('pro-br')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                        catalogMode === 'pro-br'
                          ? 'bg-amber-500 text-zinc-950'
                          : 'text-zinc-400 hover:text-zinc-100'
                      }`}
                    >
                      Pro BR · Galões 5L ({PRO_DETAILER_CATALOG.length + customProducts.length})
                    </button>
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
                      Vonixx &amp; Outras Marcas ({allVonixxCatalog.length})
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
                      Equipamentos (24)
                    </button>
                  </div>

                  {onOpenAddProductModal && (
                    <button
                      type="button"
                      onClick={onOpenAddProductModal}
                      data-testid="products-add-product-btn"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-extrabold text-white transition-colors cursor-pointer whitespace-nowrap shadow-sm"
                    >
                      <Plus className="w-4 h-4 shrink-0" />
                      <span>Adicionar Produto (IA)</span>
                    </button>
                  )}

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

              {catalogMode === 'pro-br' ? (
                <ProDetailerCatalogTool
                  embedded
                  workshopMode={workshopMode}
                  customProducts={customProducts}
                  onOpenAddProductModal={onOpenAddProductModal}
                  onDeleteCustomProduct={onDeleteCustomProduct}
                />
              ) : catalogMode === 'products' ? (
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
                        aria-label="Filtrar produto por nome ou função"
                        placeholder={`Ex: "Meguiar's", "3M", "CarPro", "pneu", "vidro", "v-floc"...`}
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

                    <div className="flex flex-wrap items-center gap-1.5">
                      {(
                        [
                          { id: 'todas' as const, label: `Todas as marcas (${allVonixxCatalog.length})` },
                          { id: 'vonixx' as const, label: `Vonixx (${VONIXX_PRODUCTS_CATALOG.length})` },
                          { id: 'dettagli' as const, label: `Dettagli (${DETTAGLI_PRODUCTS.length})` },
                        ]
                      ).map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setCatalogBrandFilter(b.id)}
                          aria-pressed={catalogBrandFilter === b.id}
                          className={`px-3 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
                            catalogBrandFilter === b.id
                              ? b.id === 'dettagli'
                                ? 'bg-amber-500 text-zinc-950 border-amber-400'
                                : b.id === 'vonixx'
                                ? 'bg-blue-600 text-white border-blue-500'
                                : 'bg-zinc-200 text-zinc-950 border-zinc-100'
                              : 'bg-[#09090b] border-[#27272a] text-zinc-300 hover:text-zinc-100 hover:border-zinc-600'
                          }`}
                        >
                          {b.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar mb-4">
                      {BASE_PH_FILTERS.map((f) => {
                        const isActive = catalogPhFilter === f.id;
                        const label =
                          f.id === 'all'
                            ? `Todos (${allVonixxCatalog.length})`
                            : f.label;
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
                            {label}
                          </button>
                        );
                      })}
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
                        Ver todos os {allVonixxCatalog.length} produtos
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                      {filteredCatalog.map((item) => (
                        <div
                          key={item.id}
                          data-testid={`catalog-card-${item.id}`}
                          className={`flex items-start gap-3.5 p-3.5 rounded-xl bg-[#09090b] border transition-colors ${
                            item.isCustom
                              ? 'border-blue-500/45 hover:border-blue-400'
                              : 'border-[#27272a] hover:border-zinc-700'
                          }`}
                        >
                          <VonixxBottleMockup product={item} size="md" />
                          <div className="min-w-0 flex-1 flex flex-col justify-between h-full">
                            <div>
                              <div className="flex items-start justify-between gap-1.5">
                                <h3 className="text-sm font-extrabold text-zinc-100 leading-snug">
                                  {item.name}
                                </h3>
                                {item.isCustom && onDeleteCustomProduct && (
                                  <button
                                    type="button"
                                    onClick={() => onDeleteCustomProduct(item.id)}
                                    aria-label={`Remover ${item.name}`}
                                    title="Remover produto adicionado"
                                    className="p-1 rounded-md text-zinc-500 hover:text-red-400 hover:bg-red-950/40 transition-colors cursor-pointer shrink-0"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                              {!item.isCustom && (
                                <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                  <span
                                    className={`inline-flex items-center px-1.5 py-0.5 rounded border text-[10px] font-extrabold uppercase tracking-wide ${
                                      item.brand === 'Dettagli'
                                        ? 'bg-amber-500/15 border-amber-400/40 text-amber-200'
                                        : 'bg-blue-500/15 border-blue-500/40 text-blue-200'
                                    }`}
                                  >
                                    {item.brand || 'Vonixx'}
                                  </span>
                                  {item.volume && (
                                    <span className="text-[10px] font-mono text-zinc-400">{item.volume}</span>
                                  )}
                                  {item.price && (
                                    <span className="text-[10px] font-mono text-emerald-300">{item.price}</span>
                                  )}
                                </div>
                              )}
                              {item.isCustom && (
                                <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                  {item.brand && (
                                    <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-[10px] font-extrabold uppercase tracking-wide text-zinc-200">
                                      {item.brand}
                                    </span>
                                  )}
                                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-blue-500/15 border border-blue-500/35 text-[10px] font-bold text-blue-300">
                                    {item.addedByAi ? 'Adicionado pela IA' : 'Personalizado'}
                                  </span>
                                  {item.volume && (
                                    <span className="text-[10px] font-mono text-zinc-400">
                                      {item.volume}
                                    </span>
                                  )}
                                </div>
                              )}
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
                            <div className="mt-2.5 pt-2 border-t border-zinc-800/80 space-y-2">
                              <ProductActionLinks
                                brand={item.brand || 'Vonixx'}
                                productName={item.name}
                                compact
                                workshopMode={workshopMode}
                              />
                              <div className="flex items-center justify-between gap-2">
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

          {/* TÉCNICAS & MACETES PRO (Substitui Minha Bancada) */}
          {activeTool === 'pro-techniques' && (
            <ProTechniquesTool
              onClose={() => onSelectTool(null)}
              onJumpToProcedure={onJumpToProcedure}
              workshopMode={workshopMode}
            />
          )}
        </div>
      )}
    </section>
  );
};
