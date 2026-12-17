import React, { useState, useEffect } from 'react';
import { Star, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';
import {
  ProcedureCardData,
  SoilLevel,
  PhType,
} from '../data/vonixxDatabase';
import { VonixxBottleMockup } from './VonixxBottleMockup';
import { EquipmentThumbnail } from './EquipmentThumbnail';
import { BrandCostBenefitSelector } from './BrandCostBenefitSelector';
import { ProAreaShowcaseStrip } from './ProAreaShowcaseStrip';
import { ProductActionLinks } from './ProductActionLinks';
import { BrandTierId } from '../data/brandComparisonData';

interface ProcedureCardProps {
  procedure: ProcedureCardData;
  soilLevel: SoilLevel;
  onChangeSoilLevel: (procId: string, level: SoilLevel) => void;
  isFavorite: boolean;
  onToggleFavorite: (procId: string) => void;
  selectedBrandTier: BrandTierId;
  onSelectBrandTier: (procId: string, tier: BrandTierId) => void;
  /** When true (during active search), focuses strictly on Products & Equipment with steps/alert tucked behind an optional toggle */
  searchFocusMode?: boolean;
  searchQuery?: string;
  workshopMode?: boolean;
}

const getPhTextClass = (phType: PhType): string => {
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

export const ProcedureCard: React.FC<ProcedureCardProps> = ({
  procedure,
  soilLevel,
  onChangeSoilLevel,
  isFavorite,
  onToggleFavorite,
  selectedBrandTier,
  onSelectBrandTier,
  searchFocusMode = false,
  searchQuery = '',
  workshopMode = false,
}) => {
  const [showDetailsInSearch, setShowDetailsInSearch] = useState(false);

  useEffect(() => {
    setShowDetailsInSearch(false);
  }, [searchFocusMode, procedure.id]);

  const activeMode = soilLevel === 'heavy' ? procedure.heavyMode : procedure.lightMode;
  const formattedNumber = String(procedure.number).padStart(2, '0');

  return (
    <article
      aria-label={`Procedimento ${formattedNumber}: ${procedure.title}`}
      className="surface-card interactive-lift rounded-2xl p-5 sm:p-6 flex flex-col justify-between"
    >
      <div>
        {/* Card Header: Unboxed Metadata Kicker + Title + Star Button */}
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400 mb-1">
              <span className="font-mono font-semibold text-blue-400 tabular-nums">
                Protocolo {formattedNumber}
              </span>
              <span aria-hidden="true">·</span>
              <span>{procedure.category}</span>
              <span aria-hidden="true">·</span>
              <span className="text-zinc-400 truncate">
                {procedure.symptomKeywords.slice(0, 3).join(', ')}
              </span>
            </div>
            <h3 className="text-xl font-extrabold text-zinc-100 tracking-tight leading-tight">
              {formattedNumber}. {procedure.title}
            </h3>
            <p className="text-sm text-zinc-400 mt-1 leading-relaxed">
              {procedure.summary}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onToggleFavorite(procedure.id)}
            aria-pressed={isFavorite}
            aria-label={
              isFavorite
                ? `Remover ${procedure.title} dos Favoritos`
                : `Salvar ${procedure.title} nos Favoritos`
            }
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
              isFavorite
                ? 'bg-amber-500/15 border-amber-500/50 text-amber-300'
                : 'bg-[#09090b] border-[#27272a] text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
            }`}
          >
            <Star
              className={`w-4 h-4 ${
                isFavorite ? 'text-amber-400 fill-amber-400' : 'text-zinc-500'
              }`}
            />
            <span>{isFavorite ? 'Favorito' : 'Favoritar'}</span>
          </button>
        </div>

        {/* Modern Sliding Segmented Control: Pouco Sujo vs Muito Sujo */}
        <div
          role="group"
          aria-label={`Nível de sujeira para ${procedure.title}`}
          className="grid grid-cols-2 gap-1.5 p-1.5 rounded-xl bg-[#09090b] border border-[#27272a] mb-5"
        >
          <button
            type="button"
            onClick={() => onChangeSoilLevel(procedure.id, 'light')}
            aria-pressed={soilLevel === 'light'}
            className={`px-3 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap truncate ${
              soilLevel === 'light'
                ? 'bg-[#18181b] text-emerald-300 border border-emerald-500/40 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            🟢 Pouco Sujo (Manutenção)
          </button>
          <button
            type="button"
            onClick={() => onChangeSoilLevel(procedure.id, 'heavy')}
            aria-pressed={soilLevel === 'heavy'}
            className={`px-3 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap truncate ${
              soilLevel === 'heavy'
                ? 'bg-[#18181b] text-red-300 border border-red-500/40 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            🔴 Muito Sujo (Pesada)
          </button>
        </div>

        {/* Active Mode Subtitle */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-[#27272a]">
          <span className="text-xs font-semibold text-zinc-300">
            Foco do Protocolo: <strong className="text-zinc-100">{activeMode.subtitle}</strong>
          </span>
          <span className="text-xs font-mono text-zinc-400 tabular-nums whitespace-nowrap shrink-0">
            {activeMode.products.length} {activeMode.products.length === 1 ? 'produto' : 'produtos'}
          </span>
        </div>

        {/* Section 1: Produtos Vonixx Recomendados */}
        <div className="mb-6">
          <h4 className="text-xs font-bold text-zinc-300 mb-3">
            Produtos Vonixx Recomendados
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {activeMode.products.map((product) => (
              <div
                key={product.id}
                  className="interactive-lift flex items-start gap-3.5 p-3.5 rounded-xl bg-[#09090b]/90 border border-[#27272a]"
              >
                <VonixxBottleMockup product={product} size="md" />
                <div className="min-w-0 flex-1">
                  <div className="text-sm sm:text-base font-extrabold text-zinc-100 leading-snug">
                    {product.name}
                  </div>

                  {/* At-a-glance "O que faz" quick headline */}
                  <div className="text-xs font-bold text-blue-300 mt-1 leading-snug">
                    O que faz: <span className="text-zinc-100 font-semibold">{product.quickAction}</span>
                  </div>

                  <div className="mt-1.5 text-xs leading-snug text-zinc-300">
                    <span className="font-bold text-emerald-300">Onde usar:</span>{' '}
                    {product.whereToUse}
                  </div>

                  {/* Mandatory Colored pH Indicator + Dilution */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs mt-1.5">
                    <span className={`font-bold ${getPhTextClass(product.phType)}`}>
                      {product.phLabel}
                    </span>
                    <span className="text-zinc-600" aria-hidden="true">·</span>
                    <span className="font-mono text-amber-400 tabular-nums">
                      {product.dilution}
                    </span>
                  </div>

                  {/* Detailed explanation */}
                  <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
                    {product.role}
                  </p>

                  {/* Quick Google Shopping / YouTube Reviews */}
                  <div className="mt-2.5 pt-2 border-t border-zinc-800/80">
                    <ProductActionLinks
                      brand="Vonixx"
                      productName={product.name}
                      compact
                      workshopMode={workshopMode}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Seletor de Marcas / Custo-Benefício (3 Opções Lado a Lado) */}
          <BrandCostBenefitSelector
            procedureId={procedure.id}
            selectedTier={selectedBrandTier}
            onSelectTier={onSelectBrandTier}
            searchQuery={searchQuery}
            collapsible
            defaultExpanded
            workshopMode={workshopMode}
          />

          {/* Catálogo Pro BR (5 a 6 Referências dos Detailers em Galões 5L) */}
          <ProAreaShowcaseStrip
            procedureId={procedure.id}
            workshopMode={workshopMode}
          />
        </div>

        {/* Section 2: Equipamentos Necessários (+ Passo a Passo) */}
        {searchFocusMode ? (
          <div className="pt-4 border-t border-[#27272a]">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h4 className="text-xs font-bold text-zinc-300">
                Equipamentos Necessários
              </h4>
              <span className="text-xs font-mono text-zinc-400 tabular-nums">
                {activeMode.equipments.length}{' '}
                {activeMode.equipments.length === 1 ? 'equipamento' : 'equipamentos'}
              </span>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeMode.equipments.map((eq) => (
                <li
                  key={`${eq.id}-${eq.name}`}
                  className="flex items-center gap-3 p-2.5 rounded-xl bg-[#09090b]/85 border border-[#27272a]"
                >
                  <EquipmentThumbnail equipment={eq} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs sm:text-sm font-bold text-zinc-100 leading-snug">
                      {eq.name}
                    </div>
                    <p className="text-[11px] text-zinc-400 leading-snug mt-0.5 line-clamp-2">
                      {eq.usage}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            {/* Optional expandable toggle for Step-by-Step + Critical Alert */}
            <div className="mt-4 pt-3 border-t border-[#27272a]/80">
              <button
                type="button"
                onClick={() => setShowDetailsInSearch((prev) => !prev)}
                aria-expanded={showDetailsInSearch}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer"
              >
                {showDetailsInSearch ? (
                  <ChevronUp className="w-4 h-4 text-blue-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-blue-400" />
                )}
                <span>
                  {showDetailsInSearch
                    ? 'Ocultar passo a passo e alerta crítico'
                    : `Ver passo a passo e alerta crítico (${activeMode.steps.length} etapas)`}
                </span>
              </button>

              {showDetailsInSearch && (
                <div className="mt-4 space-y-4">
                  <ol className="space-y-2.5">
                    {activeMode.steps.map((stepText, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3 text-xs sm:text-sm text-zinc-200 leading-relaxed"
                      >
                        <span className="w-5 h-5 rounded-md bg-blue-600/20 border border-blue-500/40 text-blue-300 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                          {idx + 1}
                        </span>
                        <span>{stepText}</span>
                      </li>
                    ))}
                  </ol>
                  <div
                    role="note"
                    aria-label={`Alerta crítico para ${procedure.title}`}
                    className="p-3.5 rounded-xl bg-red-950/30 border border-amber-500/40 flex items-start gap-3"
                  >
                    <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <div className="text-xs text-amber-200/95 leading-relaxed">
                      <strong className="text-amber-400 font-bold">Alerta Crítico: </strong>
                      {activeMode.criticalAlert}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-4 border-t border-[#27272a]">
            {/* Equipamentos Necessários com Fotos Reais */}
            <div className="lg:col-span-5">
              <h4 className="text-xs font-bold text-zinc-300 mb-3">
                Equipamentos Necessários
              </h4>
              <ul className="space-y-2.5">
                {activeMode.equipments.map((eq) => (
                  <li
                    key={`${eq.id}-${eq.name}`}
                    className="flex items-center gap-3 p-2 rounded-xl bg-[#09090b]/85 border border-[#27272a]"
                  >
                    <EquipmentThumbnail equipment={eq} size="md" />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-zinc-100 leading-snug">
                        {eq.name}
                      </div>
                      <p className="text-[11px] text-zinc-400 leading-snug mt-0.5 line-clamp-2">
                        {eq.usage}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Passo a Passo Numerado */}
            <div className="lg:col-span-7">
              <h4 className="text-xs font-bold text-zinc-300 mb-3">
                Passo a Passo de Aplicação
              </h4>
              <ol className="space-y-2.5">
                {activeMode.steps.map((stepText, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-xs sm:text-sm text-zinc-200 leading-relaxed">
                    <span className="w-5 h-5 rounded-md bg-blue-600/20 border border-blue-500/40 text-blue-300 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {idx + 1}
                    </span>
                    <span>{stepText}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </div>

      {/* Section 3: Caixa de Alerta Crítico (sempre visível no modo completo) */}
      {!searchFocusMode && (
        <div
          role="note"
          aria-label={`Alerta crítico para ${procedure.title}`}
          className="mt-5 p-3.5 rounded-xl bg-red-950/30 border border-amber-500/40 flex items-start gap-3"
        >
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-200/95 leading-relaxed">
            <strong className="text-amber-400 font-bold">Alerta Crítico: </strong>
            {activeMode.criticalAlert}
          </div>
        </div>
      )}
    </article>
  );
};
