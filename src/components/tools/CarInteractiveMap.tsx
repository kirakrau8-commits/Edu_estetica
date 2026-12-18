import React, { useState } from 'react';
import {
  MapPin,
  AlertTriangle,
  Star,
  ArrowRight,
  X,
  Wrench,
  Droplets,
  CheckCircle2,
} from 'lucide-react';
import { CAR_MAP_ZONES, CarMapZone } from '../../data/workshopData';
import {
  PROCEDURES_DATABASE,
  SoilLevel,
  PhType,
} from '../../data/vonixxDatabase';
import { VonixxBottleMockup } from '../VonixxBottleMockup';
import { EquipmentThumbnail } from '../EquipmentThumbnail';
import { SportsCoupe3D } from './SportsCoupe3D';
import { BrandCostBenefitSelector } from '../BrandCostBenefitSelector';
import { ProAreaShowcaseStrip } from '../ProAreaShowcaseStrip';
import { ProductActionLinks } from '../ProductActionLinks';
import { BrandTierId } from '../../data/brandComparisonData';
import { PROCEDURE_TO_TOPIC_VIEW, WorkspaceViewId } from '../../data/navigationTree';

interface CarInteractiveMapProps {
  onClose: () => void;
  favoriteIds: string[];
  onToggleFavorite: (procId: string) => void;
  onJumpToProcedure: (procedureId: string, productName: string) => void;
  onOpenStrengthTopic?: (viewId: WorkspaceViewId) => void;
  hideCloseButton?: boolean;
  workshopMode: boolean;
  selectedBrandTiers: Record<string, BrandTierId>;
  onSelectBrandTier: (procId: string, tier: BrandTierId) => void;
}

const getPhColor = (ph: PhType) => {
  switch (ph) {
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

export const CarInteractiveMap: React.FC<CarInteractiveMapProps> = ({
  onClose,
  favoriteIds,
  onToggleFavorite,
  onJumpToProcedure,
  onOpenStrengthTopic,
  hideCloseButton = false,
  workshopMode,
  selectedBrandTiers,
  onSelectBrandTier,
}) => {
  const [selectedZone, setSelectedZone] = useState<CarMapZone>(CAR_MAP_ZONES[0]);
  const [soilLevel, setSoilLevel] = useState<SoilLevel>(CAR_MAP_ZONES[0].defaultSoilLevel);

  const procedure =
    PROCEDURES_DATABASE.find((p) => p.id === selectedZone.procedureId) ??
    PROCEDURES_DATABASE[0];
  const modeData = soilLevel === 'heavy' ? procedure.heavyMode : procedure.lightMode;
  const isFav = favoriteIds.includes(procedure.id);
  const matchingTopicView = PROCEDURE_TO_TOPIC_VIEW[procedure.id];

  const handleSelectZone = (zone: CarMapZone) => {
    setSelectedZone(zone);
    setSoilLevel(zone.defaultSoilLevel);
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-start justify-between gap-4 pb-4 mb-5 border-b border-[#27272a]">
        <div className="min-w-0 flex-1">
          <h1 className="text-lg sm:text-xl font-extrabold text-zinc-100 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-blue-400 shrink-0" />
            <span>Carro 3D Interativo — Clique na Área Desejada</span>
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">
            Gire o cupê esportivo em 360°, dê zoom e clique em qualquer pino luminoso para ver somente os produtos, equipamentos e cuidados daquela área.
          </p>
        </div>
        {!hideCloseButton && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar Mapa Interativo do Carro"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-zinc-300 bg-[#09090b] border border-[#27272a] hover:text-zinc-100 hover:border-zinc-600 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <X className="w-4 h-4" />
            <span className="hidden sm:inline">Fechar Mapa</span>
          </button>
        )}
      </div>

      {/* Quick Zone Selector Strip (Easy for Gloved Hands / Mobile) */}
      <div className="flex flex-wrap items-center gap-1.5 mb-4">
        {CAR_MAP_ZONES.map((zone) => {
          const active = selectedZone.id === zone.id;
          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => handleSelectZone(zone)}
              className={`${
                workshopMode ? 'px-4 py-3 text-sm' : 'px-3 py-1.5 text-xs'
              } rounded-lg font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-[#09090b] border border-[#27272a] text-zinc-300 hover:border-zinc-600'
              }`}
            >
              {zone.shortLabel}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Interactive 3D Sports Coupe Detailing Studio */}
        <div className="lg:col-span-6 flex flex-col">
          <SportsCoupe3D
            zones={CAR_MAP_ZONES}
            selectedZoneId={selectedZone.id}
            onSelectZone={handleSelectZone}
            workshopMode={workshopMode}
          />
        </div>

        {/* Right: Focused Area Card (ONLY Products, Equipments, Steps & Warning for clicked part) */}
        <div className="lg:col-span-6 rounded-xl bg-[#09090b] border border-[#27272a] p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            {/* Header + Soil Toggle */}
            <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#27272a]">
              <div>
                <div className="text-xs font-semibold text-blue-400">
                  Foco na Área · {procedure.category}
                </div>
                <h3 className="text-lg font-extrabold text-zinc-100 mt-0.5">
                  {selectedZone.label}
                </h3>
                <p className="text-xs text-zinc-400 mt-1">{selectedZone.careSummary}</p>
              </div>

              <div className="inline-flex items-center p-1 rounded-lg bg-[#18181b] border border-[#27272a]">
                <button
                  type="button"
                  onClick={() => setSoilLevel('light')}
                  className={`px-3 py-1.5 rounded text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    soilLevel === 'light'
                      ? 'bg-emerald-600 text-white'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  🟢 Pouco Sujo
                </button>
                <button
                  type="button"
                  onClick={() => setSoilLevel('heavy')}
                  className={`px-3 py-1.5 rounded text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    soilLevel === 'heavy'
                      ? 'bg-red-600 text-white'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  🔴 Muito Sujo
                </button>
              </div>
            </div>

            {/* Recommended Vonixx Products (Real Photos) */}
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-300 mb-2.5">
                <Droplets className="w-4 h-4 text-blue-400" />
                <span>Produtos Vonixx para {selectedZone.shortLabel} ({modeData.products.length})</span>
              </div>
              <div className="grid grid-cols-1 2xl:grid-cols-2 gap-2.5">
                {modeData.products.map((prod) => (
                  <div
                    key={prod.name}
                    className="flex items-center gap-3 p-2.5 rounded-lg bg-[#18181b] border border-[#27272a]"
                  >
                    <VonixxBottleMockup product={prod} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-extrabold text-zinc-100 truncate">
                        {prod.name}
                      </div>
                      <div className="text-[11px] text-zinc-300 line-clamp-2 mt-0.5">
                        {prod.quickAction}
                      </div>
                      <div className="text-[11px] text-sky-300/90 line-clamp-2 mt-0.5">
                        Onde usar: {prod.whereToUse}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] mt-1">
                        <span className={`font-semibold whitespace-nowrap ${getPhColor(prod.phType)}`}>
                          {prod.phLabel}
                        </span>
                        <span className="text-zinc-600" aria-hidden="true">·</span>
                        <span className="font-mono text-amber-400 tabular-nums whitespace-nowrap">
                          {prod.dilution}
                        </span>
                      </div>
                      <div className="mt-2">
                        <ProductActionLinks
                          brand="Vonixx"
                          productName={prod.name}
                          compact
                          workshopMode={workshopMode}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Required Equipments (Real Photos) */}
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-300 mb-2">
                <Wrench className="w-4 h-4 text-amber-400" />
                <span>Equipamentos Necessários ({modeData.equipments.length})</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {modeData.equipments.map((eq) => (
                  <div
                    key={eq.id}
                    className="flex items-center gap-2.5 p-2 rounded-lg bg-[#18181b] border border-[#27272a]"
                  >
                    <EquipmentThumbnail equipment={eq} size="sm" />
                    <span className="text-xs font-semibold text-zinc-200 leading-tight">
                      {eq.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Execution Steps */}
            <div className="p-3 rounded-lg bg-[#18181b] border border-[#27272a] space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-blue-300">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>Passo a Passo ({modeData.subtitle})</span>
              </div>
              <ol className="space-y-1.5">
                {modeData.steps.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-zinc-300 leading-relaxed">
                    <span className="font-mono text-[11px] font-bold text-blue-400 shrink-0">
                      {idx + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Area Critical Care Warning */}
            <div className="p-3 rounded-lg bg-amber-950/25 border border-amber-500/35 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-200 leading-relaxed">
                <strong className="text-amber-300">Cuidado Obrigatório:</strong>{' '}
                {selectedZone.keyWarning}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-[#27272a]">
            <button
              type="button"
              onClick={() => onToggleFavorite(procedure.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                isFav
                  ? 'bg-amber-500 text-zinc-950'
                  : 'bg-[#18181b] border border-[#27272a] text-zinc-200 hover:border-amber-500/60'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-zinc-950' : 'text-amber-400'}`} />
              <span>{isFav ? 'Favoritado' : 'Favoritar'}</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              {onOpenStrengthTopic && matchingTopicView && (
                <button
                  type="button"
                  onClick={() => onOpenStrengthTopic(matchingTopicView)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#18181b] border border-blue-500/50 hover:bg-blue-600/20 text-xs font-bold text-blue-300 transition-colors cursor-pointer"
                >
                  <span>Comparar por Força (🟢🟡🔴)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                type="button"
                onClick={() =>
                  onJumpToProcedure(procedure.id, modeData.products[0]?.name ?? '')
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white transition-colors cursor-pointer"
              >
                <span>Abrir protocolo</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full-width 3-column Seletor de Marcas / Custo-Benefício synced to clicked car area */}
      <BrandCostBenefitSelector
        procedureId={procedure.id}
        selectedTier={selectedBrandTiers[procedure.id] ?? 'equilibrio'}
        onSelectTier={onSelectBrandTier}
        collapsible={false}
        defaultExpanded
        workshopMode={workshopMode}
      />

      {/* Pro BR 5L References synced to clicked 3D car area */}
      <ProAreaShowcaseStrip
        procedureId={procedure.id}
        workshopMode={workshopMode}
      />
    </div>
  );
};
