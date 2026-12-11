import React, { useState } from 'react';
import {
  MapPin,
  AlertTriangle,
  Star,
  ArrowRight,
  X,
  Wrench,
  Droplets,
} from 'lucide-react';
import { CAR_MAP_ZONES, CarMapZone } from '../../data/workshopData';
import {
  PROCEDURES_DATABASE,
  SoilLevel,
  PhType,
} from '../../data/vonixxDatabase';
import { VonixxBottleMockup } from '../VonixxBottleMockup';
import { EquipmentThumbnail } from '../EquipmentThumbnail';

interface CarInteractiveMapProps {
  onClose: () => void;
  favoriteIds: string[];
  onToggleFavorite: (procId: string) => void;
  onJumpToProcedure: (procedureId: string, productName: string) => void;
  workshopMode: boolean;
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
  workshopMode,
}) => {
  const [selectedZone, setSelectedZone] = useState<CarMapZone>(CAR_MAP_ZONES[0]);
  const [soilLevel, setSoilLevel] = useState<SoilLevel>(CAR_MAP_ZONES[0].defaultSoilLevel);

  const procedure =
    PROCEDURES_DATABASE.find((p) => p.id === selectedZone.procedureId) ??
    PROCEDURES_DATABASE[0];
  const modeData = soilLevel === 'heavy' ? procedure.heavyMode : procedure.lightMode;
  const isFav = favoriteIds.includes(procedure.id);

  const handleSelectZone = (zone: CarMapZone) => {
    setSelectedZone(zone);
    setSoilLevel(zone.defaultSoilLevel);
  };

  return (
    <div>
      <div className="flex items-start justify-between gap-4 pb-4 mb-5 border-b border-[#27272a]">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-zinc-100 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-blue-400 shrink-0" />
            Mapa Interativo do Carro
          </h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            Toque em qualquer ponto do veículo (motor, rodas, vidros, lataria, interior, bancos ou teto) para abrir os produtos Vonixx e cuidados exatos.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar Mapa Interativo do Carro"
          className="p-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Quick Zone Selector Strip (Easy for Gloved Hands / Mobile) */}
      <div className="flex flex-wrap items-center gap-1.5 mb-5">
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Crisp Top-Down Car Schematic with Interactive Hotspots */}
        <div className="lg:col-span-5 rounded-xl bg-[#09090b] border border-[#27272a] p-4 sm:p-5 flex flex-col items-center justify-center">
          <div className="text-xs font-medium text-zinc-400 mb-3 text-center">
            Clique nos pontos azuis no esquema do veículo
          </div>

          <div className="relative w-full max-w-[300px] aspect-[3/5] select-none">
            {/* Technical Automotive Top-Down Blueprint SVG */}
            <svg
              viewBox="0 0 300 500"
              aria-hidden="true"
              className="w-full h-full drop-shadow-xl"
            >
              {/* Subtle blueprint grid */}
              <defs>
                <pattern id="carGrid" width="25" height="25" patternUnits="userSpaceOnUse">
                  <path d="M 25 0 L 0 0 0 25" fill="none" stroke="#18181b" strokeWidth="1" />
                </pattern>
              </defs>
              <rect x="0" y="0" width="300" height="500" rx="16" fill="url(#carGrid)" />

              {/* Wheels (4 corners) */}
              <rect x="34" y="88" width="24" height="72" rx="8" fill="#27272a" stroke="#52525b" strokeWidth="2" />
              <rect x="242" y="88" width="24" height="72" rx="8" fill="#27272a" stroke="#52525b" strokeWidth="2" />
              <rect x="34" y="338" width="24" height="72" rx="8" fill="#27272a" stroke="#52525b" strokeWidth="2" />
              <rect x="242" y="338" width="24" height="72" rx="8" fill="#27272a" stroke="#52525b" strokeWidth="2" />

              {/* Side Mirrors */}
              <path d="M 58 175 L 32 186 L 34 202 L 60 198 Z" fill="#18181b" stroke="#52525b" strokeWidth="2" />
              <path d="M 242 175 L 268 186 L 266 202 L 240 198 Z" fill="#18181b" stroke="#52525b" strokeWidth="2" />

              {/* Main Chassis Silhouette */}
              <path
                d="M 92 34 C 125 22, 175 22, 208 34 C 232 42, 244 68, 244 106 L 244 396 C 244 434, 232 458, 208 466 C 175 476, 125 476, 92 466 C 68 458, 56 434, 56 396 L 56 106 C 56 68, 68 42, 92 34 Z"
                fill="#141418"
                stroke="#3f3f46"
                strokeWidth="2.5"
              />

              {/* Hood / Motor bay lines */}
              <path
                d="M 86 58 C 120 48, 180 48, 214 58 L 222 142 L 78 142 Z"
                fill="#18181b"
                stroke="#27272a"
                strokeWidth="1.5"
              />
              {/* Headlights */}
              <path d="M 74 44 Q 95 36 112 46" fill="none" stroke="#60a5fa" strokeWidth="3" strokeLinecap="round" />
              <path d="M 226 44 Q 205 36 188 46" fill="none" stroke="#60a5fa" strokeWidth="3" strokeLinecap="round" />

              {/* Front Windshield */}
              <path
                d="M 82 148 Q 150 134 218 148 L 208 206 Q 150 198 92 206 Z"
                fill="#0c192c"
                stroke="#3b82f6"
                strokeOpacity="0.45"
                strokeWidth="1.5"
              />

              {/* Cabin Roof + Interior Seats Hint */}
              <rect x="86" y="212" width="128" height="148" rx="18" fill="#18181b" stroke="#3f3f46" strokeWidth="1.5" />
              {/* Front Seats */}
              <rect x="98" y="226" width="42" height="46" rx="8" fill="#27272a" fillOpacity="0.6" />
              <rect x="160" y="226" width="42" height="46" rx="8" fill="#27272a" fillOpacity="0.6" />
              {/* Rear Bench */}
              <rect x="98" y="294" width="104" height="48" rx="10" fill="#27272a" fillOpacity="0.6" />

              {/* Rear Windshield */}
              <path
                d="M 92 366 Q 150 374 208 366 L 218 414 Q 150 426 82 414 Z"
                fill="#0c192c"
                stroke="#3b82f6"
                strokeOpacity="0.4"
                strokeWidth="1.5"
              />

              {/* Taillights */}
              <path d="M 76 456 Q 100 464 118 456" fill="none" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
              <path d="M 224 456 Q 200 464 182 456" fill="none" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />

              {/* Front / Rear orientation labels */}
              <text x="150" y="18" textAnchor="middle" fill="#71717a" fontSize="10" fontWeight="600">
                FRENTE
              </text>
              <text x="150" y="492" textAnchor="middle" fill="#71717a" fontSize="10" fontWeight="600">
                TRASEIRA
              </text>
            </svg>

            {/* Clickable Accessible Hotspots */}
            {CAR_MAP_ZONES.map((zone) => {
              const isSelected = selectedZone.id === zone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => handleSelectZone(zone)}
                  aria-label={`Selecionar área ${zone.label}`}
                  aria-pressed={isSelected}
                  style={{ left: `${zone.x}%`, top: `${zone.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                    isSelected
                      ? 'bg-blue-600 text-white ring-4 ring-blue-500/35 scale-110 z-20'
                      : 'bg-[#18181b]/95 border border-blue-500/60 text-zinc-100 hover:bg-blue-600 hover:text-white z-10'
                  }`}
                >
                  {zone.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Dynamic Detail Card for Selected Area */}
        <div className="lg:col-span-7 rounded-xl bg-[#09090b] border border-[#27272a] p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            {/* Header + Soil Toggle */}
            <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#27272a]">
              <div>
                <div className="text-xs font-semibold text-blue-400">
                  Área Selecionada · {procedure.category}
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

            {/* Recommended Products */}
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-300 mb-2.5">
                <Droplets className="w-4 h-4 text-blue-400" />
                <span>Produtos Vonixx para esta área ({modeData.products.length})</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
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
                      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] mt-1">
                        <span className={`font-semibold whitespace-nowrap ${getPhColor(prod.phType)}`}>
                          {prod.phLabel}
                        </span>
                        <span className="text-zinc-600" aria-hidden="true">·</span>
                        <span className="font-mono text-amber-400 tabular-nums whitespace-nowrap">
                          {prod.dilution}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Required Equipments */}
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
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                isFav
                  ? 'bg-amber-500 text-zinc-950'
                  : 'bg-[#18181b] border border-[#27272a] text-zinc-200 hover:border-amber-500/60'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-zinc-950' : 'text-amber-400'}`} />
              <span>{isFav ? 'Salvo na Minha Bancada' : 'Salvar na Minha Bancada'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onJumpToProcedure(procedure.id, modeData.products[0]?.name ?? '')
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white transition-colors cursor-pointer"
            >
              <span>Ver passo a passo completo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
