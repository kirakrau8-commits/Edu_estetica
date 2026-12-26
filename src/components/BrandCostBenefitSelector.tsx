import React, { useState, useEffect } from 'react';
import {
  Scale,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Coins,
  Award,
  Crown,
} from 'lucide-react';
import {
  BrandTierId,
  BrandTierOption,
} from '../data/brandComparisonData';
import {
  getBrandComparisonForProcedure,
  getDefaultSubComparisonId,
} from '../utils/brandComparisonLogic';
import { ProductPackageImage } from './ProductPackageImage';
import { ProductActionLinks } from './ProductActionLinks';

interface BrandCostBenefitSelectorProps {
  procedureId: string;
  selectedTier: BrandTierId;
  onSelectTier: (procedureId: string, tier: BrandTierId) => void;
  searchQuery?: string;
  collapsible?: boolean;
  defaultExpanded?: boolean;
  workshopMode?: boolean;
}

const getTierStyles = (tier: BrandTierId, isSelected: boolean) => {
  switch (tier) {
    case 'economico':
      return {
        cardBorder: isSelected
          ? 'border-emerald-500/70 bg-emerald-950/15 ring-1 ring-emerald-500/35'
          : 'border-[#27272a] bg-[#09090b]/90 hover:border-emerald-500/40',
        tierText: 'text-emerald-400',
        badgeText: 'text-emerald-300/90',
        monogramBg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300',
        activeBtn: 'bg-emerald-600 text-white border-emerald-500',
        Icon: Coins,
      };
    case 'equilibrio':
      return {
        cardBorder: isSelected
          ? 'border-blue-500/80 bg-blue-950/20 ring-1 ring-blue-500/40'
          : 'border-blue-500/30 bg-[#09090b]/95 hover:border-blue-500/60',
        tierText: 'text-blue-400',
        badgeText: 'text-blue-300',
        monogramBg: 'bg-blue-500/10 border-blue-500/35 text-blue-300',
        activeBtn: 'bg-blue-600 text-white border-blue-500',
        Icon: Award,
      };
    case 'premium':
      return {
        cardBorder: isSelected
          ? 'border-amber-500/75 bg-amber-950/15 ring-1 ring-amber-500/35'
          : 'border-[#27272a] bg-[#09090b]/90 hover:border-amber-500/45',
        tierText: 'text-amber-400',
        badgeText: 'text-amber-300/90',
        monogramBg: 'bg-amber-500/10 border-amber-500/30 text-amber-300',
        activeBtn: 'bg-amber-500 text-zinc-950 border-amber-400',
        Icon: Crown,
      };
  }
};

const guessPackageType = (productName: string): 'gallon' | 'bottle' | 'spray' | 'tin' => {
  const lower = productName.toLowerCase();
  if (lower.includes('5l') || lower.includes('1,5l')) return 'gallon';
  if (lower.includes('fusso') || lower.includes('pasta')) return 'tin';
  if (lower.includes('spray') || lower.includes('glazy')) return 'spray';
  return 'bottle';
};

export const BrandCostBenefitSelector: React.FC<BrandCostBenefitSelectorProps> = ({
  procedureId,
  selectedTier,
  onSelectTier,
  searchQuery,
  collapsible = true,
  defaultExpanded = true,
  workshopMode = false,
}) => {
  const comparison = getBrandComparisonForProcedure(procedureId);
  const [expanded, setExpanded] = useState<boolean>(defaultExpanded);
  const [activeSubId, setActiveSubId] = useState<string>(
    () => getDefaultSubComparisonId(procedureId, searchQuery) ?? ''
  );
  const [selectedAlternative, setSelectedAlternative] = useState<string | null>(null);

  useEffect(() => {
    const recommendedSub = getDefaultSubComparisonId(procedureId, searchQuery);
    if (recommendedSub) {
      setActiveSubId(recommendedSub);
    }
  }, [procedureId, searchQuery]);

  if (!comparison) return null;

  const activeSub =
    comparison.subComparisons.find((sub) => sub.subId === activeSubId) ??
    comparison.subComparisons[0];

  const vonixxOptions = activeSub.options.filter(
    (option) => option.brand.trim().toLocaleLowerCase('pt-BR') === 'vonixx'
  );
  if (vonixxOptions.length === 0) return null;
  const activeOption: BrandTierOption =
    vonixxOptions.find((option) => option.tier === selectedTier) ?? vonixxOptions[0];

  return (
    <section
      aria-label={`Opções Vonixx por custo-benefício para ${comparison.areaTitle}`}
      className="mt-5 rounded-xl bg-[#0c0c0f] border border-[#27272a] p-4 sm:p-5"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Scale className="w-4 h-4 text-blue-400 shrink-0" />
            <h4 className="text-xs sm:text-sm font-extrabold text-zinc-100 tracking-tight">
              Seletor Vonixx por Custo-Benefício
            </h4>
            <span className="text-[11px] font-mono text-zinc-400">
              · somente opções Vonixx
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            {activeSub.focus}
            {!expanded && (
              <>
                {' · '}
                <strong className="text-zinc-200">
                  Ativo: {activeOption.tierLabel} ({activeOption.brand})
                </strong>
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Sub-area Switcher (e.g., Caixa de Roda vs Rodas & Pneus, Chuva Ácida vs Limpeza) */}
          {comparison.subComparisons.length > 1 && expanded && (
            <div
              role="tablist"
              aria-label={`Subáreas de comparação para ${comparison.areaTitle}`}
              className="inline-flex items-center p-1 rounded-lg bg-[#18181b] border border-[#27272a]"
            >
              {comparison.subComparisons.map((sub) => {
                const isSubActive = sub.subId === activeSub.subId;
                return (
                  <button
                    key={sub.subId}
                    type="button"
                    role="tab"
                    aria-selected={isSubActive}
                    onClick={() => setActiveSubId(sub.subId)}
                    className={`${
                      workshopMode ? 'px-3.5 py-2 text-xs' : 'px-2.5 py-1.5 text-[11px]'
                    } rounded-md font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      isSubActive
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    {sub.label}
                  </button>
                );
              })}
            </div>
          )}

          {collapsible && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#18181b] border border-[#27272a] hover:border-zinc-600 text-[11px] font-semibold text-zinc-300 transition-colors cursor-pointer whitespace-nowrap"
            >
              {expanded ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Recolher</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5 text-blue-400" />
                  <span>Ver recomendação</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* 3 Side-by-Side Comparison Cards */}
      {expanded && (
        <div
          data-testid={`brand-selector-grid-${procedureId}`}
          className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4"
        >
          {vonixxOptions.map((opt) => {
            const isSelected = activeOption.tier === opt.tier;
            const style = getTierStyles(opt.tier, isSelected);
            const TierIcon = style.Icon;
            const tierAccent =
              opt.tier === 'economico'
                ? '#10b981'
                : opt.tier === 'premium'
                ? '#f59e0b'
                : '#3b82f6';

            return (
              <div
                key={`${activeSub.subId}-${opt.tier}`}
                className={`rounded-xl border p-3.5 flex flex-col justify-between transition-all ${style.cardBorder}`}
              >
                <div>
                  {/* Tier Header */}
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 pb-2.5 mb-2.5 border-b border-[#27272a]/90">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <TierIcon className={`w-3.5 h-3.5 shrink-0 ${style.tierText}`} />
                      <span className={`text-xs font-extrabold ${style.tierText}`}>
                        {opt.tierLabel}
                      </span>
                    </div>
                    <span className={`text-[10px] font-semibold whitespace-nowrap ${style.badgeText}`}>
                      {opt.badge}
                    </span>
                  </div>

                  {/* Brand & Product Identity with Verified Photo + onError Fallback */}
                  <div className="flex items-start gap-3">
                    <ProductPackageImage
                      src={opt.imagePath}
                      brand={opt.brand}
                      productName={opt.productName}
                      packageType={guessPackageType(opt.productName)}
                      accentColor={tierAccent}
                      variant="thumb"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                        {opt.brand}
                      </div>
                      <div className="text-xs sm:text-sm font-extrabold text-zinc-100 leading-snug mt-0.5">
                        {opt.productName}
                      </div>
                      <div className="text-[11px] font-mono text-zinc-400 mt-1 leading-snug">
                        {opt.dilution}
                      </div>
                    </div>
                  </div>

                  {/* Cost & Rendimento Strip */}
                  <div className="grid grid-cols-2 gap-2 mt-3 p-2 rounded-lg bg-[#18181b]/90 border border-[#27272a]">
                    <div>
                      <div className="text-[10px] text-zinc-500">Faixa média</div>
                      <div className="text-xs font-mono font-bold text-zinc-100 tabular-nums mt-0.5">
                        {opt.priceRange}
                      </div>
                    </div>
                    <div className="border-l border-[#27272a] pl-2">
                      <div className="text-[10px] text-zinc-500">Custo / uso</div>
                      <div className={`text-xs font-mono font-bold tabular-nums mt-0.5 ${style.tierText}`}>
                        {opt.costPerCar}
                      </div>
                    </div>
                  </div>

                  {/* Performance + Highlight */}
                  <div className="mt-2.5 space-y-1.5">
                    <div className="text-[11px] font-semibold text-zinc-200">
                      {opt.performanceNote}
                    </div>
                    <p className="text-[11px] text-zinc-400 leading-relaxed">
                      {opt.highlight}
                    </p>
                    <div className="text-[11px] text-zinc-500 leading-snug">
                      <strong className="text-zinc-300">Ideal para:</strong> {opt.idealFor}
                    </div>
                  </div>

                  {false && opt.alternative && (
                    <div className={`mt-3 rounded-lg border p-2.5 transition-colors ${
                      selectedAlternative === opt.alternative.brand
                        ? 'border-emerald-500/70 bg-emerald-950/20'
                        : 'border-emerald-500/25 bg-emerald-950/10'
                    }`}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
                          Segunda escolha · {opt.alternative.brand}
                        </span>
                        <span className="text-[10px] text-emerald-400/80">mesma finalidade</span>
                      </div>
                      <div className="mt-1 text-[11px] font-bold text-zinc-100">
                        {opt.alternative.productName}
                      </div>
                      <div className="mt-1 text-[10px] leading-snug text-zinc-400">
                        {opt.alternative.dilution}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedAlternative(opt.alternative?.brand ?? null);
                          onSelectTier(procedureId, opt.tier);
                        }}
                        aria-pressed={selectedAlternative === opt.alternative.brand}
                        className={`mt-2 w-full rounded-md border px-2 py-1.5 text-[10px] font-bold transition-colors cursor-pointer ${
                          selectedAlternative === opt.alternative.brand
                            ? 'border-emerald-500 bg-emerald-600 text-white'
                            : 'border-emerald-500/40 bg-[#18181b] text-emerald-300 hover:bg-emerald-950/40'
                        }`}
                      >
                        {selectedAlternative === opt.alternative.brand
                          ? 'Sandet selecionado'
                          : 'Usar alternativa Sandet'}
                      </button>
                    </div>
                  )}
                </div>

                {/* Google / YouTube Links + Interactive Selection Button */}
                <div className="mt-3 pt-2.5 border-t border-[#27272a]/80 space-y-2">
                  <ProductActionLinks
                    brand={opt.brand}
                    productName={opt.productName}
                    compact
                    workshopMode={workshopMode}
                  />
                  <button
                    type="button"
                    onClick={() => onSelectTier(procedureId, opt.tier)}
                    aria-pressed={isSelected}
                    className={`w-full inline-flex items-center justify-center gap-1.5 ${
                      workshopMode ? 'py-2.5 text-xs' : 'py-2 text-[11px]'
                    } px-3 rounded-lg border font-bold transition-colors cursor-pointer ${
                      isSelected
                        ? style.activeBtn
                        : 'bg-[#18181b] border-[#27272a] text-zinc-300 hover:text-white hover:border-zinc-600'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{isSelected ? 'Opção selecionada' : `Usar ${opt.tierLabel}`}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
