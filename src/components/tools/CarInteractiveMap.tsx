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
  Pencil,
} from 'lucide-react';
import { CAR_MAP_ZONES, CarMapZone } from '../../data/workshopData';
import {
  PROCEDURES_DATABASE,
  SoilLevel,
} from '../../data/vonixxDatabase';
import { EquipmentThumbnail } from '../EquipmentThumbnail';
import { SportsCoupe3D } from './SportsCoupe3D';
import { BrandTierId } from '../../data/brandComparisonData';
import { PROCEDURE_TO_TOPIC_VIEW, WorkspaceViewId } from '../../data/navigationTree';
import { BrandProductsSideBySide } from '../BrandProductsSideBySide';
import { CustomDetailingProduct } from '../../utils/customProductsLogic';
import { ProductPackageImage } from '../ProductPackageImage';
import { getCustomProductsForCarZone } from '../../utils/carMapProductLogic';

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
  customProducts?: CustomDetailingProduct[];
  onEditCustomProduct?: (id: string) => void;
}

export const CarInteractiveMap: React.FC<CarInteractiveMapProps> = ({
  onClose,
  favoriteIds,
  onToggleFavorite,
  onJumpToProcedure,
  onOpenStrengthTopic,
  hideCloseButton = false,
  workshopMode,
  customProducts = [],
  onEditCustomProduct,
}) => {
  const [selectedZone, setSelectedZone] = useState<CarMapZone>(CAR_MAP_ZONES[0]);
  const [soilLevel, setSoilLevel] = useState<SoilLevel>(CAR_MAP_ZONES[0].defaultSoilLevel);

  const procedure =
    PROCEDURES_DATABASE.find((p) => p.id === selectedZone.procedureId) ??
    PROCEDURES_DATABASE[0];
  const modeData = soilLevel === 'heavy' ? procedure.heavyMode : procedure.lightMode;
  const isFav = favoriteIds.includes(procedure.id);
  const matchingTopicView = PROCEDURE_TO_TOPIC_VIEW[procedure.id];
  const productsForZone = getCustomProductsForCarZone(
    customProducts,
    selectedZone.id,
    soilLevel
  );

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
        <div className="lg:col-span-5 flex flex-col">
          <SportsCoupe3D
            zones={CAR_MAP_ZONES}
            selectedZoneId={selectedZone.id}
            onSelectZone={handleSelectZone}
            workshopMode={workshopMode}
          />
        </div>

        {/* Right: Focused Area Card (ONLY Products, Equipments, Steps & Warning for clicked part) */}
        <div className="lg:col-span-7 rounded-xl bg-[#09090b] border border-[#27272a] p-4 sm:p-5 flex flex-col justify-between gap-4">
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

            {/* Produtos fixos Vonixx e produtos cadastrados manualmente para a área */}
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-300 mb-2.5">
                <Droplets className="w-4 h-4 text-blue-400" />
                <span>
                  Produtos para {selectedZone.shortLabel} —{' '}
                  <span className="text-blue-300">Vonixx</span> e produtos cadastrados por você
                </span>
              </div>
              <BrandProductsSideBySide
                procedureId={procedure.id}
                soil={soilLevel}
                vonixxProducts={modeData.products}
                workshopMode={workshopMode}
                variant="compact"
              />
              {productsForZone.length > 0 && (
                <div className="mt-3 space-y-2">
                  <div className="text-xs font-semibold text-zinc-300">Seus produtos cadastrados para esta área</div>
                  {productsForZone.map((product) => (
                    <article key={product.id} className="flex items-start gap-3 rounded-lg border border-violet-500/35 bg-violet-950/10 p-2.5">
                      <ProductPackageImage src={product.imagePath} brand={product.brand} productName={product.name} volume={product.volume} packageType={product.packageType} accentColor={product.bottleStyle.labelAccent} variant="thumb" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <strong className="text-xs text-zinc-100">{product.brand} {product.name}</strong>
                          {product.soilCondition && <span className="rounded bg-violet-500/15 px-1.5 py-0.5 text-[10px] text-violet-200">{product.soilCondition === 'light' ? 'Pouco sujo' : 'Muito sujo'}</span>}
                        </div>
                        <div className="text-[11px] text-zinc-300 mt-1">{product.quickAction}</div>
                        <div className="text-[11px] text-zinc-400 mt-0.5">Onde usar: {product.whereToUse} · Diluição: {product.dilution}</div>
                      </div>
                      {onEditCustomProduct && <button type="button" onClick={() => onEditCustomProduct(product.id)} aria-label={`Editar ${product.brand} ${product.name}`} title="Editar produto" className="rounded p-1.5 text-violet-300 hover:bg-violet-500/15"><Pencil className="h-3.5 w-3.5" /></button>}
                    </article>
                  ))}
                </div>
              )}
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

    </div>
  );
};
