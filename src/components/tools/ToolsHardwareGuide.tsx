import React, { useState } from 'react';
import { Palette, X } from 'lucide-react';
import {
  BRUSH_BRISTLE_GUIDES,
  MICROFIBER_COLOR_RULES,
  NOZZLE_DEGREE_GUIDES,
} from '../../data/workshopData';

interface ToolsHardwareGuideProps {
  onClose: () => void;
  workshopMode: boolean;
}

type HardwareSubTab = 'microfibras' | 'pinceis' | 'bicos';

export const ToolsHardwareGuide: React.FC<ToolsHardwareGuideProps> = ({
  onClose,
  workshopMode,
}) => {
  const [subTab, setSubTab] = useState<HardwareSubTab>('microfibras');

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 mb-5 border-b border-[#27272a]">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-zinc-100 flex items-center gap-2">
            <Palette className="w-5 h-5 text-blue-400 shrink-0" />
            Guia de Bicos, Pincéis e Microfibras
          </h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            Código de cores para nunca contaminar panos entre áreas, escolha correta de cerdas e graus seguros de bicos de lavadora.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar Guia de Bicos, Pincéis e Microfibras"
          className="p-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Sub-Tabs */}
      <div
        role="tablist"
        aria-label="Seções do Guia de Acessórios"
        className="flex flex-wrap items-center gap-1.5 mb-5"
      >
        {[
          { id: 'microfibras' as const, label: 'Código de Cores (Microfibras)' },
          { id: 'pinceis' as const, label: 'Tipos de Cerdas (Pincéis & Escovas)' },
          { id: 'bicos' as const, label: 'Graus de Bicos (Lavadora)' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={subTab === tab.id}
            onClick={() => setSubTab(tab.id)}
            className={`${
              workshopMode ? 'px-4 py-2.5 text-sm' : 'px-3.5 py-2 text-xs'
            } rounded-lg font-bold transition-colors cursor-pointer whitespace-nowrap ${
              subTab === tab.id
                ? 'bg-blue-600 text-white'
                : 'bg-[#09090b] border border-[#27272a] text-zinc-300 hover:border-zinc-600'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 1. Microfibers Color Code */}
      {subTab === 'microfibras' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {MICROFIBER_COLOR_RULES.map((mf) => (
            <div
              key={mf.id}
              className="p-4 rounded-xl bg-[#09090b] border border-[#27272a] flex items-start gap-3.5"
            >
              <div
                aria-hidden="true"
                className={`w-10 h-10 rounded-lg shrink-0 mt-0.5 shadow-inner ${mf.swatchClass}`}
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-zinc-100">{mf.colorName}</h3>
                  <span className="font-mono text-xs text-amber-400 font-bold tabular-nums">
                    {mf.recommendedGsm}
                  </span>
                </div>
                <div className="text-xs font-bold text-blue-400 mt-0.5">{mf.zone}</div>
                <div className="text-[11px] text-zinc-400 mt-1">
                  <strong className="text-zinc-300">Trama:</strong> {mf.weaveType}
                </div>
                <p className="text-xs text-zinc-300 mt-1.5 leading-relaxed">{mf.rule}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 2. Brush Bristles */}
      {subTab === 'pinceis' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {BRUSH_BRISTLE_GUIDES.map((brush) => (
            <div
              key={brush.id}
              className="p-4 rounded-xl bg-[#09090b] border border-[#27272a] space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-zinc-100">{brush.type}</h3>
                <span className={`text-xs font-bold ${brush.accentClass}`}>
                  {brush.softness}
                </span>
              </div>
              <p className="text-xs text-zinc-200 leading-relaxed">
                <strong className="text-blue-400">Onde usar:</strong> {brush.whereToUse}
              </p>
              <p className="text-xs text-red-300 leading-relaxed">
                <strong>Evitar em:</strong> {brush.avoid}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* 3. Pressure Washer Nozzle Degrees */}
      {subTab === 'bicos' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {NOZZLE_DEGREE_GUIDES.map((nozzle) => (
            <div
              key={nozzle.degree}
              className="p-4 rounded-xl bg-[#09090b] border border-[#27272a] flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono text-xs font-extrabold ${
                      nozzle.degree === '40°' ? 'text-zinc-950' : 'text-white'
                    } ${nozzle.swatchClass}`}
                  >
                    {nozzle.degree}
                  </span>
                  <span
                    className={`text-xs font-bold ${
                      nozzle.safety === 'Proibido'
                        ? 'text-red-400'
                        : nozzle.safety === 'Cuidado'
                        ? 'text-amber-400'
                        : 'text-emerald-400'
                    }`}
                  >
                    {nozzle.safety}
                  </span>
                </div>
                <h3 className="text-xs font-extrabold text-zinc-100">{nozzle.colorName}</h3>
                <p className="text-xs text-zinc-300 mt-1.5 leading-relaxed">{nozzle.bestUse}</p>
              </div>
              <div className="pt-2 border-t border-[#27272a] text-[11px] text-zinc-400">
                {nozzle.distanceTip}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
